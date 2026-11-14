import { useEffect, useState } from 'react';
import { localStore } from '@/api/localStore';

export default function PrivatePhoto({ fileUri, alt, className = '' }) {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    if (!fileUri) return undefined;
    setFailed(false);
    localStore.photos.read({ file_uri: fileUri })
      .then((result) => {
        if (alive) setUrl(result?.signed_url || null);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [fileUri]);

  if (failed) {
    return (
      <div className={`flex items-center justify-center bg-secondary text-[10px] text-muted-foreground ${className}`}>
        Photo unavailable
      </div>
    );
  }
  if (!url) {
    return <div className={`animate-pulse bg-secondary ${className}`} aria-hidden="true" />;
  }
  return <img src={url} alt={alt} className={`object-cover ${className}`} />;
}