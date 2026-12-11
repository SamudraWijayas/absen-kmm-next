import Image from "next/image";
import React from "react";

const NavLogo = () => {
  return (
    <div className="fixed left-0 right-0 top-0 z-50 border-b border-gray-200 bg-white px-4 py-2 dark:border-gray-700 dark:bg-black">
      <Image
        src="/images/logo/generuss.png"
        width={300}
        height={300}
        alt="Logo"
        className="h-auto w-24 object-contain"
        priority
      />
    </div>
  );
};

export default NavLogo;