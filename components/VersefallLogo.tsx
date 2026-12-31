import React from 'react';
import { VersefallEmblem } from './FactionCrest';

interface VersefallLogoProps {
  title: string;
  subtitle: string;
}

/** Le logo de la famille Only Men : étoile d'or à cœur d'améthyste, capitales gravées à la feuille d'or. */
const VersefallLogo: React.FC<VersefallLogoProps> = ({ title, subtitle }) => (
  <div className="om-logo">
    <VersefallEmblem className="om-logo-crest" />
    <h1 className="om-logo-word" aria-label={title}>
      <span className="om-logo-back" aria-hidden="true">
        {title}
      </span>
      <span className="om-logo-front" aria-hidden="true">
        {title}
      </span>
    </h1>
    <p className="om-logo-sub">
      <span aria-hidden="true">✦</span>
      {subtitle}
      <span aria-hidden="true">✦</span>
    </p>
  </div>
);

export default VersefallLogo;
