import Image from 'next/image';

export function Logo(props: { className?: string }) {
  return <Image src="/logo.png" alt="Logo do Ministério Deuteronômion" width={48} height={48} {...props} />;
}
