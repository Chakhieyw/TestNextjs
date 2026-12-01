"use client";

import Image from "next/image";

type GameImageProps = {
  // "/..." = ไฟล์ในโฟลเดอร์ public, "data:..." = รูปที่ผู้ใช้อัปโหลด (เก็บใน localStorage)
  src: string;
  alt: string;
  className?: string;
};

function GameImage({ src, alt, className }: GameImageProps) {
  if (!src || src.startsWith("/")) {
    return (
      <Image
        src={src || "/valorant.jpg"}
        alt={alt}
        width={1200}
        height={675}
        className={className}
      />
    );
  }

  // next/image ไม่รองรับ data URL จึงใช้ <img> ธรรมดาสำหรับรูปที่ผู้ใช้อัปโหลด
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={className} />
  );
}

export default GameImage;
