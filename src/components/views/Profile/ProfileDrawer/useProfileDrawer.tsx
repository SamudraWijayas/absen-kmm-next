import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";

const schemaUpdateProfile = yup.object().shape({
  nama: yup.string().required("Nama lengkap wajib diisi"),
  no_induk: yup.string().nullable().optional(),
  tmp_lahir: yup.string().nullable().optional(),
  tgl_lahir: yup.string().required("Tanggal lahir wajib diisi"),
  jenis_kelamin: yup.string().required("Jenis kelamin wajib dipilih"),
  gol_darah: yup.string().required("Golongan darah wajib dipilih"),
  no_hp: yup.string().nullable().optional(),
  mahasiswa: yup.boolean().required("Status mahasiswa wajib dipilih"),
  kuliah: yup.string().when("mahasiswa", {
    is: true,
    then: (s) => s.trim().required("Tempat kuliah wajib diisi"),
    otherwise: (s) => s.nullable().notRequired(),
  }),
  nama_ortu: yup.string().required("Nama orang tua wajib diisi"),
  nama_ibu: yup.string().nullable().optional(),
  pek_ortu: yup.string().nullable().optional(),
  anak_ke: yup.string().nullable().optional(),
  status_kel: yup.string().nullable().optional(),
  alamat: yup.string().nullable().optional(),
});

const useProfileDrawer = () => {
  const {
    control: controlUpdateProfile,
    handleSubmit: handleSubmitUpdateProfile,
    formState: { errors: errorsUpdateProfile },
    reset: resetUpdateProfile,
    watch: watchUpdateProfile,
    setValue: setValueUpdateProfile,
  } = useForm({
    resolver: yupResolver(schemaUpdateProfile),
  });

  return {
    controlUpdateProfile,
    errorsUpdateProfile,
    handleSubmitUpdateProfile,
    resetUpdateProfile,
    watchUpdateProfile,
    setValueUpdateProfile,
  };
};

export default useProfileDrawer;
