import { ApproachType, CampaignSnapshot, FactionId, Language, StoryApiResponse } from '../types';
import { SCENE_VARIANTS } from './offlineScenes';
import { FACTIONS, FACTION_LIST } from './factions';
import { countAlliedFactions } from './gameEngine';

interface LocalizedText {
  fr: string;
  en: string;
}

const pick = (text: LocalizedText, lang: Language) => text[lang];

const getPartnerFaction = (playerId: FactionId, offset: number): FactionId => {
  const others = FACTION_LIST.filter((id) => id !== playerId);
  return others[offset % others.length];
};

/** Tour où se pose le choix ultime. */
const FINAL_CHOICE_TURN = 8;

export type PlayerIntent = 'investigate' | 'unite' | 'dominate' | 'yield' | 'none';

const INTENT_BY_APPROACH: Record<ApproachType, PlayerIntent> = {
  espionage: 'investigate',
  arcane: 'investigate',
  diplomacy: 'unite',
  assault: 'dominate',
};

/** Mots-clés, pour les ordres écrits librement par le joueur : aucun bouton ne leur correspond. */
const INTENT_KEYWORDS: Array<[PlayerIntent, string[]]> = [
  ['unite', ['alli', 'émiss', 'envoy', 'partag', 'share', 'coalition', 'traité', 'unir', 'unite', 'conseil', 'council', 'paix', 'peace']],
  ['dominate', ['écras', 'purg', 'crush', 'bombard', 'extermin', 'anéant', 'annihil', 'seul', 'alone', 'force', 'attaqu', 'attack']],
  ['investigate', ['enquêt', 'infiltr', 'analy', 'investigat', 'decode', 'écoute', 'listen', 'dialogue', 'traqu', 'trace', 'cherch', 'search', 'absolu']],
];

/**
 * Ce que le joueur a voulu faire. Un bouton porte son intention : on la lit, on ne la devine plus dans ses mots.
 * (Avant le 31/12/2026, trois boutons différents des tours 5 à 7 avaient le même effet en français.)
 */
export const readIntent = (campaign: CampaignSnapshot, choiceText: string | null): PlayerIntent => {
  if (!choiceText) return 'none';
  const lastTurn = campaign.turns[campaign.turns.length - 1];
  const index = lastTurn ? lastTurn.choices.findIndex((choice) => choice.text === choiceText) : -1;
  if (index >= 0) {
    // Choix ultime : accepter la Perfection Silencieuse n'est pas une enquête, c'est un renoncement.
    if (campaign.turnNumber >= FINAL_CHOICE_TURN && index === 1) return 'yield';
    return INTENT_BY_APPROACH[lastTurn.choices[index].approach];
  }
  const lower = choiceText.toLowerCase();
  return INTENT_KEYWORDS.find(([, words]) => words.some((word) => lower.includes(word)))?.[0] ?? 'none';
};

export const generateOfflineTurn = (
  campaign: CampaignSnapshot,
  choiceText: string | null,
  language: Language,
  rollOutcome?: 'triumph' | 'success' | 'pyrrhic' | 'failure' | null
): StoryApiResponse => {
  const withRollFlavor = (res: StoryApiResponse): StoryApiResponse => {
    if (!rollOutcome || !choiceText) return res;
    const prefixMap: Record<'triumph' | 'success' | 'pyrrhic' | 'failure', LocalizedText> = {
      triumph: {
        fr: 'Exécution magistrale ! Votre manœuvre dépasse toutes les prévisions et galvanise l\'ensemble de votre secteur. ',
        en: 'Masterstroke execution! Your maneuver exceeds every projection and electrifies the entire sector. ',
      },
      success: {
        fr: 'Ordre accompli avec précision. ',
        en: 'Orders executed cleanly. ',
      },
      pyrrhic: {
        fr: 'L\'objectif est atteint, mais dans la douleur : vos lignes encaissent un lourd contrecoup. ',
        en: 'The objective is secured, yet at a stinging cost as your lines absorb the backlash. ',
      },
      failure: {
        fr: 'Revers brutal ! L\'opération dérape sous la contre-offensive ennemie, semant l\'urgence sur la passerelle. ',
        en: 'Brutal reversal! The operation buckles under hostile counterfire, plunging the bridge into urgent crisis. ',
      },
    };
    return {
      ...res,
      scene: `${pick(prefixMap[rollOutcome], language)}${res.scene}`,
      intensity: rollOutcome === 'failure' ? 'high' : res.intensity,
    };
  };
  const base = buildBaseOfflineTurn(campaign, choiceText, language);
  return withRollFlavor(applySceneVariant(base, campaign.turnNumber + 1, language));
};

/** Pose la scène écrite pour ce tour, s'il y en a une. Les effets du choix précédent ne changent pas. */
const applySceneVariant = (
  res: StoryApiResponse,
  turn: number,
  language: Language
): StoryApiResponse => {
  const variant = SCENE_VARIANTS[turn];
  if (!variant || res.ending) return res;
  return {
    ...res,
    locationName: pick(variant.location, language),
    advisorQuote: pick(variant.quote, language),
    scene: pick(variant.scene, language),
    choices: variant.choices.map((choice) => ({
      text: pick(choice.text, language),
      approach: choice.approach,
      riskHint: pick(choice.riskHint, language),
    })),
  };
};

const buildBaseOfflineTurn = (
  campaign: CampaignSnapshot,
  choiceText: string | null,
  language: Language
): StoryApiResponse => {
  const faction = FACTIONS[campaign.factionId];
  const turn = campaign.turnNumber + 1;
  const allies = countAlliedFactions(campaign.sectors, campaign.factionId);
  const neighborA = getPartnerFaction(campaign.factionId, 0);
  const neighborB = getPartnerFaction(campaign.factionId, 1);

  const advisorName = faction.advisor.name;
  const advisorTitle = pick(faction.advisor.title, language);

  const intent = readIntent(campaign, choiceText);
  const isInvestigative = intent === 'investigate';
  const isDiplomatic = intent === 'unite';
  const isBrutal = intent === 'dominate';

  // Opening Crisis (Turn 1)
  if (turn === 1 || choiceText === null) {
    return {
      locationName: pick(
        { fr: 'Citadelle de Commandement · Frontière du Vide', en: 'Command Citadel · Void Frontier' },
        language
      ),
      advisorName,
      advisorTitle,
      advisorQuote: pick(
        {
          fr: 'Les morts ne restent plus silencieux, Commandant. Et nos propres sanctuaires prêchent déjà la reddition.',
          en: 'The dead refuse to rest, Commander. And within our own walls, fanatics already preach surrender.',
        },
        language
      ),
      scene: pick(
        {
          fr: `Des balises d'alerte crépitent sur toute la bordure de votre secteur. Sans avertissement, les nécropoles orbitales et les champs de bataille oubliés s'éveillent : des légions de revenants déferlent contre vos avant-postes, animées par une dissonance froide qui glace les capteurs. Au même instant, des prédicateurs vêtus d'albâtre surgissent dans vos cités, dénonçant votre commandement et promettant une « Paix Immobile » à ceux qui déposeront les armes. Tout porte à croire que cette double crise n'a rien d'accidentel.`,
          en: `Alert beacons fracture across the perimeter of your realm. Without warning, orbital ossuaries and forgotten battlefields stir awake: tides of revenants surge against your outposts, driven by a frigid dissonance that frosts every sensor array. At the very same hour, alabaster-robed preachers emerge across your districts, denouncing your command and promising a "Motionless Peace" to any who lay down their arms. Every sign warns that this twin crisis is anything but accidental.`,
        },
        language
      ),
      choices: [
        {
          text: pick(
            {
              fr: 'Infiltrer les cultes d\'albâtre et analyser la signature énergétique des revenants',
              en: 'Infiltrate the alabaster cults and analyze the revenants\' energy signature',
            },
            language
          ),
          approach: 'espionage',
          riskHint: pick({ fr: '+Lucidité · Risque sur la Cohésion', en: '+Insight · Cohesion risk' }, language),
        },
        {
          text: pick(
            {
              fr: 'Envoyer un émissaire d\'urgence aux secteurs voisins pour coordonner une défense commune',
              en: 'Dispatch an emergency envoy to neighboring sectors to coordinate a joint defense',
            },
            language
          ),
          approach: 'diplomacy',
          riskHint: pick({ fr: '+Alliance · Délai tactique', en: '+Alliance · Tactical delay' }, language),
        },
        {
          text: pick(
            {
              fr: 'Lancer une purge militaire immédiate contre les morts-vivants et les prédicateurs',
              en: 'Launch an immediate military purge against both the undead and the preachers',
            },
            language
          ),
          approach: 'assault',
          riskHint: pick({ fr: '+Contrôle rapide · Risque de Silence', en: '+Fast control · Silence risk' }, language),
        },
      ],
      deltas: { silence: 4 },
      diplomacyShifts: [],
      unlockedLore: [campaign.factionId, 'absolutist_war', 'verse_drive'],
      intensity: 'medium',
      visualMood: faction.visualMood,
      ending: null,
    };
  }

  // Act 1 -> Act 2: Discovery of the Prisoner (Turns 2-4)
  if (turn <= 4) {
    if (turn === 2) {
      return {
        locationName: pick(
          { fr: 'Relais Astral de Nadir', en: 'Nadir Astral Relay' },
          language
        ),
        advisorName,
        advisorTitle,
        advisorQuote: pick(
          {
            fr: isInvestigative
              ? 'Nos sondes ont capté un murmure sous le chaos : la Mort elle-même appelle à l\'aide.'
              : 'La ligne tient à peine, mais une anomalie géométrique pulse au cœur de la faille.',
            en: isInvestigative
              ? 'Our probes caught a whisper beneath the chaos: Death itself is calling out.'
              : 'The line barely holds, yet a geometric anomaly pulses at the heart of the breach.',
          },
          language
        ),
        scene: pick(
          {
            fr: isInvestigative
              ? `Votre enquête porte ses fruits : les symboles gravés par les cultistes ne sont pas chaotiques, mais d'une perfection mathématique glaciale. En remontant le flux qui ranime les morts, vos analystes découvrent une faille singulière où résonne la voix grave de L'Absolu. La force cosmique de la Mort n'attaque pas les vivants, elle est enchaînée dans une cage de cristal blanc, et son énergie siphonnée déborde en vagues nécrotiques à travers le multivers.`
              : `Votre décision stabilise temporairement la frontière, mais laisse une impression inquiétante : chaque fois que vos troupes repoussent les revenants, des éclats de cristal blanc se forment dans le vide spatial, figés et silencieux. Un message crypté traverse soudain vos consoles, une présence ancienne se présentant comme L'Absolu implore une audience secrète avant que le geôlier démoniaque ne referme sa prison.`,
            en: isInvestigative
              ? `Your investigation pays off: the glyphs etched by the cultists are not chaotic, but coldly mathematical. Tracing the current animating the dead, your analysts uncover a singular rift echoing with the solemn voice of L'Absolu. Death is not attacking the living, it has been shackled inside a cage of white crystal, its siphoned essence overflowing as necrotic tides across the verses.`
              : `Your command steadies the frontier for now, yet leaves an unsettling aftermath: wherever your forces repel the revenants, shards of pale white crystal congeal in the void, motionless and mute. Suddenly an encrypted pulse cuts across your bridge, an ancient presence naming itself L'Absolu begs for a covert parley before its demonic jailer seals the vault.`,
          },
          language
        ),
        choices: [
          {
            text: pick(
              {
                fr: 'Ouvrir un dialogue risqué avec L\'Absolu pour connaître l\'identité de ses geôliers',
                en: 'Open a risky dialogue with L\'Absolu to uncover who imprisoned it',
              },
              language
            ),
            approach: 'arcane',
            riskHint: pick({ fr: '+Lucidité majeure · Révélation', en: '+Major Insight · Revelation' }, language),
          },
          {
            text: pick(
              {
                fr: 'Partager ces relevés avec les autres factions pour forger un pacte de renseignement',
                en: 'Share these readings with rival factions to forge an intelligence pact',
              },
              language
            ),
            approach: 'diplomacy',
            riskHint: pick({ fr: '+Diplomatie · +Cohésion', en: '+Diplomacy · +Cohesion' }, language),
          },
          {
            text: pick(
              {
                fr: 'Saisir l\'énergie de la faille pour renforcer votre propre flotte de guerre',
                en: 'Siphon the rift\'s energy to reinforce your own war fleet',
              },
              language
            ),
            approach: 'assault',
            riskHint: pick({ fr: '+Forces · +Silence', en: '+Forces · +Silence' }, language),
          },
        ],
        deltas: isInvestigative
          ? { insight: 16, cohesion: 4, silence: 5 }
          : isDiplomatic
            ? { insight: 8, cohesion: 8, silence: 6 }
            : { forces: 8, cohesion: -6, silence: 10 },
        diplomacyShifts: isDiplomatic
          ? [{ factionId: neighborA, change: 'up' }]
          : isBrutal
            ? [{ factionId: neighborA, change: 'down' }]
            : [],
        unlockedLore: ['labsolu'],
        intensity: 'medium',
        visualMood: 'nexus',
        ending: null,
      };
    }

    // Turns 3-4: Freeing L'Absolu & The Demonic Jailer
    return {
      locationName: pick(
        { fr: 'Geôle de Verre · Abysse de l\'Absolu', en: 'The Glass Vault · Abyss of L\'Absolu' },
        language
      ),
      advisorName,
      advisorTitle,
      advisorQuote: pick(
        {
          fr: 'Un Seigneur Démon garde les chaînes de la Mort. Mais son armure porte des sceaux... angéliques.',
          en: 'A Demon Warden guards Death\'s chains. Yet its armor bears seals... of angelic craft.',
        },
        language
      ),
      scene: pick(
        {
          fr: `Au cœur d'un secteur figé hors du temps, votre escadre découvre la prison de L'Absolu : un astrolabe titanesque scellé par un Démon colossal, Malakor le Chaîneur. À mesure que le combat s'engage, un détail stupéfiant éclate : le Démon ne sert pas le chaos librement, il est lui-même entravé par des filaments de lumière dorée. L'Absolu vous avertit que briser la prison déclenchera la fureur de ceux qui tirent les ficelles, les architectes invisibles du Grand Silence.`,
          en: `Deep within a sector frozen outside time, your strike wing uncovers L'Absolu's prison: a titanic astrolabe guarded by a colossal Demon, Malakor the Chain-Binder. As blades and beams collide, a staggering detail emerges: the Demon does not serve chaos freely, golden filaments of rigid light bind its own limbs. L'Absolu warns that shattering the vault will provoke the hidden architects of the Great Silence.`,
        },
        language
      ),
      choices: [
        {
          text: pick(
            {
              fr: 'Briser les sceaux dorés pour libérer L\'Absolu et interroger le Démon vaincu',
              en: 'Shatter the golden seals to free L\'Absolu and interrogate the defeated Demon',
            },
            language
          ),
          approach: 'arcane',
          riskHint: pick({ fr: '+Lucidité · Déclenche Acte III', en: '+Insight · Triggers Act III' }, language),
        },
        {
          text: pick(
            {
              fr: 'Appeler vos alliés sur place pour partager la victoire et sceller une coalition',
              en: 'Summon neighboring allies to share the victory and seal a coalition',
            },
            language
          ),
          approach: 'diplomacy',
          riskHint: pick({ fr: '+Alliance · +Cohésion', en: '+Alliance · +Cohesion' }, language),
        },
        {
          text: pick(
            {
              fr: 'Anéantir le Démon et absorber les débris de la prison sans témoins',
              en: 'Annihilate the Demon and seize the prison shards without witnesses',
            },
            language
          ),
          approach: 'assault',
          riskHint: pick({ fr: '+Forces · Voie Tyrannique', en: '+Forces · Tyrannical path' }, language),
        },
      ],
      deltas: isInvestigative
        ? { insight: 16, forces: -5, silence: 6 }
        : isDiplomatic
          ? { cohesion: 10, insight: 10, silence: 5 }
          : { forces: 10, cohesion: -8, silence: 11 },
      diplomacyShifts: isDiplomatic
        ? [{ factionId: neighborB, change: 'up' }]
        : isBrutal
          ? [{ factionId: neighborB, change: 'down' }]
          : [],
      unlockedLore: ['demons', 'great_silence'],
      intensity: 'high',
      visualMood: 'eclipse',
      ending: null,
    };
  }

  // Act 3: Demonic Invasion & Exposing the Célestes (Turns 5-7)
  if (turn <= 7) {
    return {
      locationName: pick(
        { fr: 'Corridor de la Déchirure · Front Multiversel', en: 'Tear Corridor · Multiversal Front' },
        language
      ),
      advisorName,
      advisorTitle,
      advisorQuote: pick(
        {
          fr: 'Les démons déferlent par milliers, mais ils fuient autant qu\'ils attaquent. Les Célestes nettoient leurs traces !',
          en: 'Demons pour through by the thousands, yet they flee as much as they strike. The Célestes are erasing the evidence!',
        },
        language
      ),
      scene: pick(
        {
          fr: `La libération partielle de L'Absolu a provoqué un cataclysme : le ciel des six secteurs s'ouvre sur une invasion démoniaque sans précédent. Pourtant, vos capteurs révèlent une vérité terrifiante : des cathédrales blanches apparaissent aux abords des batailles, offrant aux mondes désespérés un bouclier de cristal qui fige tout, vivants, morts et pensées. Les Célestes manipulaient les Démons depuis le premier jour pour pousser le multivers à supplier pour la Perfection Silencieuse.`,
          en: `L'Absolu's stirring has unleashed a cataclysm: skies across all six sectors tear open into an unprecedented demonic tide. Yet your sensors expose a chilling truth: white marble cathedrals materialize along the battle lines, offering desperate worlds a crystalline shield that freezes everything, living, dead, and thought alike. The Célestes orchestrated the Demonic invasion from day one to make the multiverse beg for Silent Perfection.`,
        },
        language
      ),
      choices: [
        {
          text: pick(
            {
              fr: 'Diffuser les preuves de la trahison des Célestes et convoquer le Conseil Uni des Factions',
              en: 'Broadcast proof of the Célestes\' betrayal and convene the United Faction Council',
            },
            language
          ),
          approach: 'diplomacy',
          riskHint: pick({ fr: '+Alliances · +Lucidité · Voie de l\'Éveil', en: '+Alliances · +Insight · Awakening path' }, language),
        },
        {
          text: pick(
            {
              fr: 'Traquer le relais d\'ordres des Échos du Silence pour retourner la faille contre les Célestes',
              en: 'Trace the Echoes of Silence command relay to turn the rift against the Célestes',
            },
            language
          ),
          approach: 'espionage',
          riskHint: pick({ fr: '-Silence · +Lucidité', en: '-Silence · +Insight' }, language),
        },
        {
          text: pick(
            {
              fr: 'Écraser les Démons seul par la force brute et imposer votre hégémonie sur les ruines',
              en: 'Crush the Demons alone through brute force and impose hegemony over the ruins',
            },
            language
          ),
          approach: 'assault',
          riskHint: pick({ fr: '+Forces · -Alliances · Risque Tyrannique', en: '+Forces · -Alliances · Tyrannical risk' }, language),
        },
      ],
      deltas: isDiplomatic
        ? { cohesion: 10, insight: 12, silence: -4 }
        : isInvestigative
          ? { insight: 14, silence: -8, forces: -4 }
          : { forces: 8, cohesion: -10, silence: 12 },
      diplomacyShifts: isDiplomatic
        ? [
            { factionId: getPartnerFaction(campaign.factionId, turn), change: 'up' },
            { factionId: getPartnerFaction(campaign.factionId, turn + 1), change: 'up' },
          ]
        : isBrutal
          ? [{ factionId: getPartnerFaction(campaign.factionId, turn), change: 'down' }]
          : [],
      unlockedLore: ['celestes', 'echoes_of_silence'],
      intensity: 'high',
      visualMood: 'cathedral',
      ending: null,
    };
  }

  // Act 4: The Final War & Ending Resolution (Turns 8-9+)
  if (turn === FINAL_CHOICE_TURN) {
    return {
      locationName: pick(
        { fr: 'Sanctuaire de l\'Ange Parfait · Cœur du Silence', en: 'Sanctum of the Perfect Angel · Heart of Silence' },
        language
      ),
      advisorName,
      advisorTitle,
      advisorQuote: pick(
        {
          fr: 'Le Gardien des Célestes nous fait face. L\'heure du choix ultime pour le multivers a sonné.',
          en: 'The Warden of the Célestes stands before us. The final hour of the multiverse is here.',
        },
        language
      ),
      scene: pick(
        {
          fr: `Au centre de la déchirure brille la flèche d'albâtre du Premier Céleste, l'Ange Parfait qui enchaîna L'Absolu. Sa voix résonne sans colère dans vos esprits : las de son devoir éternel, il envie le libre arbitre des mortels tout en le jugeant trop cruel pour survivre. Ses Échos du Silence se déploient en formation géométrique absolue. Derrière vous, l'état de vos alliances et la clarté de votre vision décideront si le multivers s'éveille, se fige dans le cristal ou plie sous un nouveau tyran.`,
          en: `At the heart of the rift gleams the alabaster spire of the First Céleste, the Perfect Angel who chained L'Absolu. His voice resonates without anger: weary of eternal duty, he resents mortal free will while believing a motionless crystal cosmos is the only mercy left. His Echoes of Silence deploy in flawless geometric formation. Behind you, your alliances and hard-won truth will decide whether the multiverse awakens, freezes into glass, or kneels beneath a new tyrant.`,
        },
        language
      ),
      choices: [
        {
          text: pick(
            {
              fr: 'Unir les flottes alliées et L\'Absolu libéré pour briser le trône de l\'Ange Parfait',
              en: 'Unite the allied fleets and freed L\'Absolu to shatter the Perfect Angel\'s throne',
            },
            language
          ),
          approach: 'diplomacy',
          riskHint: pick({ fr: 'Déclenche la Fin de l\'Éveil (si Lucidité/Alliés suffisants)', en: 'Triggers Awakening Ending (if Insight/Allies sufficient)' }, language),
        },
        {
          text: pick(
            {
              fr: 'Accepter la Perfection Silencieuse pour épargner davantage de souffrances au multivers',
              en: 'Accept Silent Perfection to spare the multiverse further suffering',
            },
            language
          ),
          approach: 'arcane',
          riskHint: pick({ fr: 'Déclenche la Fin de la Stagnation', en: 'Triggers Stagnation Ending' }, language),
        },
        {
          text: pick(
            {
              fr: 'Détruire l\'Ange seul et vous emparer du pouvoir de L\'Absolu pour régner sans partage',
              en: 'Slay the Angel alone and seize L\'Absolu\'s power to rule unchallenged',
            },
            language
          ),
          approach: 'assault',
          riskHint: pick({ fr: 'Déclenche la Fin Tyrannique', en: 'Triggers Tyrannical Ending' }, language),
        },
      ],
      deltas: { silence: 6 },
      diplomacyShifts: [],
      unlockedLore: ['perfect_angel'],
      intensity: 'high',
      visualMood: 'eclipse',
      ending: null,
    };
  }

  // Final Turn (Turn 9+): Epilogue
  const wantsAwakening =
    (isDiplomatic || isInvestigative) && (campaign.resources.insight >= 55 || allies >= 2);
  const wantsTyranny = isBrutal;

  if (wantsAwakening) {
    return {
      locationName: pick({ fr: 'L\'Aube des Versets Libérés', en: 'Dawn of the Unbound Verses' }, language),
      advisorName,
      advisorTitle,
      advisorQuote: pick(
        { fr: 'Le cristal se brise. Le temps reprend sa course, Commandant.', en: 'The crystal shatters. Time breathes again, Commander.' },
        language
      ),
      scene: pick(
        {
          fr: `Portés par une coalition sans précédent et la libération totale de L'Absolu, vos vaisseaux fendent l'armada des Échos du Silence. L'Ange Parfait tombe non dans la haine, mais dans le soulagement d'un devoir enfin achevé. Les chaînes de cristal se dissolvent en pluie d'étoiles sur les six secteurs. Le multivers porte les cicatrices de la guerre, mais la vie, la mort et le libre arbitre reprennent leur danse éternelle : l'ère de l'Éveil commence.`,
          en: `Borne forward by an unprecedented coalition and the full liberation of L'Absolu, your fleets cleave through the Echoes of Silence. The Perfect Angel falls not in hatred, but in the quiet relief of an endless vigil finally ended. Crystalline chains dissolve into starlight across all six sectors. The multiverse bears deep scars, yet life, death, and free will resume their eternal dance: the Age of Awakening has begun.`,
        },
        language
      ),
      choices: [],
      deltas: { silence: -40, cohesion: 20 },
      diplomacyShifts: [],
      unlockedLore: ['perfect_angel'],
      intensity: 'low',
      visualMood: 'eclipse',
      ending: 'awakening',
    };
  }

  if (wantsTyranny) {
    return {
      locationName: pick({ fr: 'Trône d\'Obsidienne · Hégémonie Absolue', en: 'Obsidian Throne · Absolute Hegemony' }, language),
      advisorName,
      advisorTitle,
      advisorQuote: pick(
        { fr: 'Plus aucun rival ne se dresse. Le multivers vous appartient, au prix de son âme.', en: 'No rival remains standing. The multiverse is yours, at the cost of its soul.' },
        language
      ),
      scene: pick(
        {
          fr: `Vos armées écrasent à la fois les Démons et le Gardien Céleste sans jamais partager le commandement. Dans le vide laissé par la chute des dieux, votre faction s'empare des chaînes de L'Absolu et impose sa loi de fer sur les cinq autres secteurs brisés. La guerre est terminée, mais une nouvelle ombre s'étend sur les étoiles : vous avez remplacé la cage de cristal par un empire impitoyable.`,
          en: `Your war machine crushes both the Demons and the Celestial Warden without ever sharing command. In the vacuum left by fallen gods, your faction seizes L'Absolu's chains and imposes iron rule across the five broken sectors. The war is over, yet a darker shadow drapes the stars: you have traded a crystal cage for a ruthless empire.`,
        },
        language
      ),
      choices: [],
      deltas: { forces: 15, cohesion: -20 },
      diplomacyShifts: [],
      unlockedLore: ['perfect_angel'],
      intensity: 'high',
      visualMood: 'citadel',
      ending: 'tyrannical',
    };
  }

  return {
    locationName: pick({ fr: 'Le Jardin de Cristal · Perfection Silencieuse', en: 'The Crystal Garden · Silent Perfection' }, language),
    advisorName,
    advisorTitle,
    advisorQuote: pick(
      { fr: 'Plus un cri, plus une guerre... plus un seul battement de cœur.', en: 'No more cries, no more wars... not a single heartbeat left.' },
      language
    ),
    scene: pick(
      {
        fr: `Par lassitude ou faute d'avoir uni les peuples à temps, le voile d'albâtre des Célestes recouvre les six secteurs. Les guerres s'éteignent en un instant, les étoiles suspendent leur course, et chaque cité devient une sculpture d'une beauté glaciale. L'ordre est absolu, la souffrance n'existe plus, mais nul ne choisira plus jamais demain. Le Grand Silence a triomphé.`,
        en: `Through exhaustion or a fractured alliance, the Célestes' alabaster veil settles over all six sectors. Every war halts mid-breath, stars suspend in immaculate symmetry, and every citadel turns into frozen glass. Order is absolute and suffering is gone, yet no soul will ever choose tomorrow again. The Great Silence has triumphed.`,
      },
      language
    ),
    choices: [],
    deltas: { silence: 100 },
    diplomacyShifts: [],
    unlockedLore: ['great_silence'],
    intensity: 'low',
    visualMood: 'cathedral',
    ending: 'stagnation',
  };
};
