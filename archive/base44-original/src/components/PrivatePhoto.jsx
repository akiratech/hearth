import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';

export default function PrivatePhoto({ fileUri, alt, className = '' }) {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    if (!fileUri) return undefined;
    setFailed(false);
    base44.integrations.Core.CreateFileSignedUrl({ file_uri: fileUri })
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