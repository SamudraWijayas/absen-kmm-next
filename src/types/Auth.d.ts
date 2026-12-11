import { Session, User } from "next-auth";
import { JWT } from "next-auth/jwt";

declare module "next-auth" {
  interface User {
    id?: string | null;
    nama?: string;
    accessToken?: string;
  }

  interface Session {
    accessToken?: string;
    user?: {
      id?: string | null;
      nama?: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    user?: {
      id?: string | null;
      nama?: string;
    };
  }
}

/* =========================
   APP TYPES
========================= */
interface ILogin {
  identifier: string;
  password: string;
}

interface IActivation {
  code: string;
}

interface UserExtended extends User {
  accessToken?: string;
}

interface SessionExtended extends Session {
  accessToken?: string;
}

interface JWTExtended extends JWT {
  user?: UserExtended;
}

interface IProfile {
  id?: string;
  nama?: string;
  no_induk?: string | null;
  anak_ke?: string | null;
  status_kel?: string | null;
  tmp_lahir?: string | null;
  tgl_lahir?: staring | DateValue;
  jenis_kelamin?: string;
  gol_darah?: string;
  nama_ortu?: string;
  nama_ibu?: string | null;
  no_hp?: string | null;
  pek_ortu?: string | null;
  alamat?: string | null;
  hasPassword?: string;
  mahasiswa?: boolean | string;
  kuliah?: string | null;
  foto?: string | FileList;
  jenjangId?: string;
  jenjang?: {
    id?: string;
    name?: string;
  };
  kelasJenjangId?: string;
  kelasJenjang?: {
    id?: string;
    name?: string;
  };
  kelompokId?: string;
  kelompok?: {
    id?: string;
    name?: string;
  };
  desaId?: string;
  desa?: {
    id?: string;
    name?: string;
  };
  daerahId?: string;
  daerah?: {
    id?: string;
    name?: string;
  };
}

interface IUpdatePassword {
  oldPassword: string;
  password: string;
  confirmPassword: string;
}
interface ISetPassword {
  password: string;
  confirmPassword: string;
}

export type {
  ILogin,
  IActivation,
  JWTExtended,
  SessionExtended,
  UserExtended,
  IProfile,
  IUpdatePassword,
  ISetPassword,
};
