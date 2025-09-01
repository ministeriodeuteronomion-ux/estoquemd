'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';

export default function VersionInfo() {
  const [version, setVersion] = useState('');

  useEffect(() => {
    const buildTimestamp = process.env.NEXT_PUBLIC_BUILD_TIMESTAMP;
    if (buildTimestamp) {
        const date = new Date(parseInt(buildTimestamp, 10));
        const buildNumber = date.getTime().toString().slice(-10);
        const formattedDate = format(date, 'ddMMyyyy');
        const formattedTime = format(date, 'HH:mm');
        setVersion(`v. ${buildNumber} - ${formattedDate} ${formattedTime}`);
    } else {
        setVersion('v. dev');
    }
  }, []);

  return (
    <p className="mt-1">
      {version}
    </p>
  );
}
