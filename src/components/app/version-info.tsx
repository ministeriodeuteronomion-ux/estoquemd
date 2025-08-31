'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';

export default function VersionInfo() {
  const [version, setVersion] = useState('');

  useEffect(() => {
    const now = new Date();
    const buildNumber = now.getTime().toString().slice(-10); // Use a portion of the timestamp as a build number
    const formattedDate = format(now, 'ddMMyyyy');
    const formattedTime = format(now, 'HH:mm');
    setVersion(`v. ${buildNumber} - ${formattedDate} ${formattedTime}`);
  }, []);

  return (
    <p className="mt-1">
      {version}
    </p>
  );
}
