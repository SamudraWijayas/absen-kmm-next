import React, { useEffect } from "react";
import {
  Button,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  Input,
  Select,
  SelectItem,
  Skeleton,
  Spinner,
  Textarea,
} from "@heroui/react";
import { IProfile } from "@/types/Auth";
import useProfileDrawer from "./useProfileDrawer";
import { Controller } from "react-hook-form";
import { toInputDate } from "@/utils/date";
import {
  Briefcase,
  Calendar,
  GraduationCap,
  Hash,
  Home,
  MapPin,
  Phone,
  User,
  Users,
} from "lucide-react";

interface PropTypes {
  isOpen: boolean;
  onClose: () => void;
  onOpenChange: () => void;
  dataProfile: IProfile;
  onUpdate: (data: IProfile) => void;
  isPendingUpdate: boolean;
  isSuccessUpdate: boolean;
  refetchProfile: () => void;
}

const ProfileDrawer = (props: PropTypes) => {
  const {
    isOpen,
    onClose,
    onOpenChange,
    dataProfile,
    onUpdate,
    isPendingUpdate,
    isSuccessUpdate,
  } = props;

  const {
    controlUpdateProfile,
    errorsUpdateProfile,
    handleSubmitUpdateProfile,
    resetUpdateProfile,
    watchUpdateProfile,
    setValueUpdateProfile,
  } = useProfileDrawer();

  const isMahasiswa = watchUpdateProfile("mahasiswa");

  useEffect(() => {
    if (isSuccessUpdate && isOpen) {
      onClose();
    }
  }, [isSuccessUpdate, isOpen, onClose]);

  useEffect(() => {
    if (dataProfile) {
      setValueUpdateProfile("nama", dataProfile?.nama || "");
      setValueUpdateProfile("no_induk", dataProfile?.no_induk || "");
      setValueUpdateProfile("tmp_lahir", dataProfile?.tmp_lahir || "");
      setValueUpdateProfile(
        "tgl_lahir",
        dataProfile?.tgl_lahir ? toInputDate(`${dataProfile.tgl_lahir}`) : "",
      );
      setValueUpdateProfile("jenis_kelamin", dataProfile?.jenis_kelamin || "");
      setValueUpdateProfile("gol_darah", dataProfile?.gol_darah || "");
      setValueUpdateProfile("no_hp", dataProfile?.no_hp || "");
      setValueUpdateProfile(
        "mahasiswa",
        dataProfile?.mahasiswa === true || dataProfile?.mahasiswa === "true",
      );
      setValueUpdateProfile("kuliah", dataProfile?.kuliah || "");
      setValueUpdateProfile("nama_ortu", dataProfile?.nama_ortu || "");
      setValueUpdateProfile("nama_ibu", dataProfile?.nama_ibu || "");
      setValueUpdateProfile("pek_ortu", dataProfile?.pek_ortu || "");
      setValueUpdateProfile("anak_ke", dataProfile?.anak_ke || "");
      setValueUpdateProfile("status_kel", dataProfile?.status_kel || "");
      setValueUpdateProfile("alamat", dataProfile?.alamat || "");
    }
  }, [dataProfile, setValueUpdateProfile]);

  return (
    <Drawer
      isOpen={isOpen}
      placement="bottom"
      onOpenChange={onOpenChange}
      onClose={onClose}
      scrollBehavior="inside"
    >
      <DrawerContent className="rounded-t-3xl overflow-hidden max-h-[90vh]">
        <form
          onSubmit={handleSubmitUpdateProfile((formData) =>
            onUpdate({
              ...formData,
              kuliah: formData.mahasiswa ? formData.kuliah?.trim() || null : null,
            }),
          )}
          className="flex flex-col max-h-[90vh]"
        >
          <DrawerHeader className="border-b border-gray-200 pb-3 text-xl font-bold text-gray-900">
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-bold">Update Profile</h2>
              <p className="text-xs font-normal text-gray-500">
                Perbarui data profil generus kamu
              </p>
            </div>
          </DrawerHeader>

          {/* BODY */}
          <DrawerBody className="p-5 space-y-5 overflow-y-auto">
            <div className="flex flex-col gap-5">
              <Skeleton isLoaded={!!dataProfile?.nama} className="rounded-xl">
                <Controller
                  name="nama"
                  control={controlUpdateProfile}
                  render={({ field }) => (
                    <Input
                      {...field}
                      startContent={<User size={16} />}
                      label="Nama Lengkap"
                      variant="bordered"
                      labelPlacement="outside"
                      placeholder="Masukkan nama"
                      isInvalid={!!errorsUpdateProfile.nama}
                      errorMessage={errorsUpdateProfile.nama?.message}
                    />
                  )}
                />
              </Skeleton>

              <Controller
                name="no_induk"
                control={controlUpdateProfile}
                render={({ field }) => (
                  <Input
                    {...field}
                    value={field.value ?? ""}
                    startContent={<Hash size={16} />}
                    label="No. Induk"
                    variant="bordered"
                    labelPlacement="outside"
                    placeholder="Masukkan nomor induk"
                  />
                )}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Controller
                  name="tmp_lahir"
                  control={controlUpdateProfile}
                  render={({ field }) => (
                    <Input
                      {...field}
                      value={field.value ?? ""}
                      startContent={<MapPin size={16} />}
                      label="Tempat Lahir"
                      variant="bordered"
                      labelPlacement="outside"
                      placeholder="Kota kelahiran"
                    />
                  )}
                />

                <Skeleton
                  isLoaded={!!dataProfile?.tgl_lahir}
                  className="rounded-xl"
                >
                  <Controller
                    name="tgl_lahir"
                    control={controlUpdateProfile}
                    render={({ field }) => (
                      <Input
                        {...field}
                        type="date"
                        startContent={<Calendar size={16} />}
                        label="Tanggal Lahir"
                        variant="bordered"
                        labelPlacement="outside"
                        isInvalid={!!errorsUpdateProfile.tgl_lahir}
                        errorMessage={errorsUpdateProfile.tgl_lahir?.message}
                      />
                    )}
                  />
                </Skeleton>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Skeleton
                  isLoaded={!!dataProfile?.jenis_kelamin}
                  className="rounded-xl"
                >
                  <Controller
                    name="jenis_kelamin"
                    control={controlUpdateProfile}
                    render={({ field }) => (
                      <Select
                        label="Jenis Kelamin"
                        variant="bordered"
                        labelPlacement="outside"
                        selectedKeys={field.value ? [field.value] : []}
                        onSelectionChange={(value) =>
                          field.onChange(Array.from(value)[0])
                        }
                      >
                        <SelectItem key="Laki-laki">Laki-laki</SelectItem>
                        <SelectItem key="Perempuan">Perempuan</SelectItem>
                      </Select>
                    )}
                  />
                </Skeleton>

                <Skeleton
                  isLoaded={!!dataProfile?.gol_darah}
                  className="rounded-xl"
                >
                  <Controller
                    name="gol_darah"
                    control={controlUpdateProfile}
                    render={({ field }) => (
                      <Select
                        label="Golongan Darah"
                        variant="bordered"
                        labelPlacement="outside"
                        selectedKeys={field.value ? [field.value] : []}
                        onSelectionChange={(value) =>
                          field.onChange(Array.from(value)[0])
                        }
                        isInvalid={!!errorsUpdateProfile.gol_darah}
                        errorMessage={errorsUpdateProfile.gol_darah?.message}
                      >
                        {["A", "B", "AB", "O", "-"].map((item) => (
                          <SelectItem key={item}>{item}</SelectItem>
                        ))}
                      </Select>
                    )}
                  />
                </Skeleton>
              </div>

              <Controller
                name="no_hp"
                control={controlUpdateProfile}
                render={({ field }) => (
                  <Input
                    {...field}
                    value={field.value ?? ""}
                    startContent={<Phone size={16} />}
                    label="No. HP / WhatsApp"
                    variant="bordered"
                    labelPlacement="outside"
                    placeholder="Contoh: 081234567890"
                  />
                )}
              />

              <Skeleton
                isLoaded={dataProfile?.mahasiswa !== undefined}
                className="rounded-xl"
              >
                <Controller
                  name="mahasiswa"
                  control={controlUpdateProfile}
                  render={({ field }) => (
                    <Select
                      label="Status Mahasiswa"
                      variant="bordered"
                      labelPlacement="outside"
                      disallowEmptySelection
                      selectedKeys={
                        field.value !== undefined
                          ? [field.value.toString()]
                          : []
                      }
                      onSelectionChange={(keys) => {
                        const value = Array.from(keys)[0];
                        field.onChange(value === "true");
                      }}
                    >
                      <SelectItem key="true">Aktif</SelectItem>
                      <SelectItem key="false">Tidak Aktif</SelectItem>
                    </Select>
                  )}
                />
              </Skeleton>

              {isMahasiswa && (
                <Controller
                  name="kuliah"
                  control={controlUpdateProfile}
                  render={({ field }) => (
                    <Input
                      {...field}
                      value={field.value ?? ""}
                      startContent={<GraduationCap size={16} />}
                      label="Tempat Kuliah / Kampus"
                      variant="bordered"
                      labelPlacement="outside"
                      placeholder="Contoh: Universitas Lampung"
                      isInvalid={!!errorsUpdateProfile.kuliah}
                      errorMessage={errorsUpdateProfile.kuliah?.message}
                    />
                  )}
                />
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Skeleton
                  isLoaded={!!dataProfile?.nama_ortu}
                  className="rounded-xl"
                >
                  <Controller
                    name="nama_ortu"
                    control={controlUpdateProfile}
                    render={({ field }) => (
                      <Input
                        {...field}
                        startContent={<Users size={16} />}
                        label="Nama Ayah / Orang Tua"
                        variant="bordered"
                        labelPlacement="outside"
                        placeholder="Nama ayah / orang tua"
                        isInvalid={!!errorsUpdateProfile.nama_ortu}
                        errorMessage={errorsUpdateProfile.nama_ortu?.message}
                      />
                    )}
                  />
                </Skeleton>

                <Controller
                  name="nama_ibu"
                  control={controlUpdateProfile}
                  render={({ field }) => (
                    <Input
                      {...field}
                      value={field.value ?? ""}
                      startContent={<Users size={16} />}
                      label="Nama Ibu"
                      variant="bordered"
                      labelPlacement="outside"
                      placeholder="Nama ibu"
                    />
                  )}
                />
              </div>

              <Controller
                name="pek_ortu"
                control={controlUpdateProfile}
                render={({ field }) => (
                  <Input
                    {...field}
                    value={field.value ?? ""}
                    startContent={<Briefcase size={16} />}
                    label="Pekerjaan Orang Tua"
                    variant="bordered"
                    labelPlacement="outside"
                    placeholder="Contoh: Wiraswasta, PNS"
                  />
                )}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Controller
                  name="anak_ke"
                  control={controlUpdateProfile}
                  render={({ field }) => (
                    <Input
                      {...field}
                      value={field.value ?? ""}
                      label="Anak Ke"
                      variant="bordered"
                      labelPlacement="outside"
                      placeholder="Contoh: 1"
                    />
                  )}
                />

                <Controller
                  name="status_kel"
                  control={controlUpdateProfile}
                  render={({ field }) => (
                    <Input
                      {...field}
                      value={field.value ?? ""}
                      label="Status Keluarga"
                      variant="bordered"
                      labelPlacement="outside"
                      placeholder="Contoh: Anak Kandung"
                    />
                  )}
                />
              </div>

              <Controller
                name="alamat"
                control={controlUpdateProfile}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    value={field.value ?? ""}
                    startContent={<Home size={16} className="mt-1" />}
                    label="Alamat Lengkap"
                    variant="bordered"
                    labelPlacement="outside"
                    placeholder="Masukkan alamat tempat tinggal"
                    minRows={2}
                  />
                )}
              />
            </div>
          </DrawerBody>

          {/* FOOTER */}
          <DrawerFooter className="flex gap-3 border-t border-gray-100">
            <Button
              variant="bordered"
              onPress={() => {
                resetUpdateProfile();
                onClose();
              }}
            >
              Batal
            </Button>
            <Button color="primary" type="submit" disabled={isPendingUpdate}>
              {isPendingUpdate ? <Spinner size="sm" color="white" /> : "Simpan"}
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
};

export default ProfileDrawer;
