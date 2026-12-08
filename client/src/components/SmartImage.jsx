import React, { useState, useEffect } from 'react';
import { createFallbackSvgDataUri } from '../utils/images';

export default function SmartImage({
  src,
  alt,
  fallbackType = 'hero',
  fallbackLabel = '',
  className = '',
  ...props
}) {
  const [imgSrc, setImgSrc] = useState(src || createFallbackSvgDataUri(fallbackType, fallbackLabel));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    setImgSrc(src || createFallbackSvgDataUri(fallbackType, fallbackLabel));
  }, [src, fallbackType, fallbackLabel]);

  const handleError = () => {
    if (!failed) {
      setFailed(true);
      setImgSrc(createFallbackSvgDataUri(fallbackType, fallbackLabel || alt));
    }
  };

  return <img src={imgSrc} alt={alt} onError={handleError} className={className} {...props} />;
}
