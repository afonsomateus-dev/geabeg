import { differenceInYears } from "date-fns";
import type { DonationFormInputs } from "../types/donation";
import { PayerStatus, type ProductFormInputs } from "../types/product";
import { ScoutCategoryType, type Scout, type ScoutFormInputs, type StudentPayload } from "../types/scout";

export const convertToReal = (price: number) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(price);
}

export const maskCEP = (value: string) => {
  return value
    .replace(/\D/g, "")
    .replace(/^(\d{5})(\d)/, "$1-$2")
    .slice(0, 9);
}

export const maskPhone = (value: string) => {
  return value
    .replace(/\D/g, "")
    .replace(/^(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d)/, "$1-$2")
    .slice(0, 15);
}

export const maskCPF = (value: string) => {
  return value
    .replace(/\D/g, "")
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
    .slice(0, 14);
}

export const maskDate = (value: string) => {
  return value
    .replace(/\D/g, "")
    .replace(/^(\d{2})(\d)/, "$1/$2")
    .replace(/^(\d{2})\/(\d{2})(\d)/, "$1/$2/$3")
    .slice(0, 10);
}

export const unmask = (value?: string) =>
  value ? value.replace(/\D/g, "") : "";


function mapRamoToCategory(
  ramo: string
): ScoutCategoryType | undefined {
  const upper = ramo.toUpperCase();

  if (upper in ScoutCategoryType) {
    return ScoutCategoryType[upper as keyof typeof ScoutCategoryType];
  }

  return undefined;
}

export function studentPayloadToScout(
  student: StudentPayload
): Scout {
  return {
    id: student.id?.toString(),
    registration: student.student_id ?? '',
    name: student.name,
    age: student.age,
    cpf: student.cpf,
    rg: student.rg,
    birthDate: student.bith_date,
    phoneNumber: student.phone_number ?? '',
    category: mapRamoToCategory(student.ramo),
    responsible1: {
      name: student.parents?.[0]?.parent_name,
      contact: student.parents?.[0]?.contact,
    },
    responsible2: {
      name: student.parents?.[1]?.parent_name,
      contact: student.parents?.[1]?.contact,
    },
    address: {
      address: student.adress ?? '',
      cep: student.cep ?? '',
      city: student.city ?? '',
      uf: student.uf ?? '',
      complement: student.complement ?? '',
      landmark: student.reference ?? ''
    },
    product_list: student.product_list
  };
}

export function scoutToStudentPayload(
  scout: Scout
): StudentPayload {
  return {
    id: scout.id ? Number(scout.id) : undefined,
    student_id: scout.registration,
    name: scout.name,
    age: scout.age,
    cpf: scout.cpf,
    rg: scout.rg,
    bith_date: scout.birthDate,
    ramo: scout.category ?? "",
    parents: [
      {
        parent_name: scout.responsible1?.name ?? '',
        contact: scout.responsible1?.contact ?? ''
      },
      {
        parent_name: scout.responsible2?.name ?? '',
        contact: scout.responsible2?.contact ?? ''
      }
    ],
    adress: scout.address?.address ?? '',
    cep: scout.address?.cep ?? '',
    city: scout.address?.city ?? '',
    uf: scout.address?.uf ?? '',
    complement: scout.address?.complement ?? '',
    reference: scout.address?.landmark ?? ''
  };
}

export function mountStudentPayload(
  scoutForm: ScoutFormInputs
) {
  return {
    name: scoutForm.name,
    cpf: unmask(scoutForm.cpf),
    bith_date: scoutForm.birthDate,
    age: calculateAge(scoutForm.birthDate),
    rg: scoutForm.rg,
    phone_number: unmask(scoutForm.phoneNumber),
    adress: scoutForm.address.address,
    ramo: scoutForm.category,
    parents: [
      {
        parent_name: scoutForm.responsible1.name,
        contact: unmask(scoutForm.responsible1.contact)
      },
      {
        parent_name: scoutForm.responsible2.name,
        contact: unmask(scoutForm.responsible2.contact)
      },
    ],
    date: new Date().toISOString().split("T")[0],
    cep: unmask(scoutForm.address.cep),
    uf: scoutForm.address.uf,
    city: scoutForm.address.city,
    complement: scoutForm.address.complement,
    reference: scoutForm.address.landmark
  }
}

export function mountProductPayload(productForm: ProductFormInputs) {
  return {
    name: productForm.name,
    price: productForm.price,
    description: productForm.description,
    start_date: productForm.initialDate.toISOString().split("T")[0],
    end_date: productForm.endDate.toISOString().split("T")[0],
    type: "product",
    giver_name: "Teste"
  }
}

export function mountDonationPayload(donationForm: DonationFormInputs) {
  return {
    name: donationForm.name,
    price: donationForm.price,
    description: 'Teste',
    giver_name: donationForm.donatorName,
    start_date: donationForm.donationDate.toISOString().split("T")[0],
    end_date: new Date().toISOString().split("T")[0],
    type: "donation",
  }
}

export const mountPayerPayload = (scouts: Scout[]) => {
  return scouts.map(scout => ({
    student_id: scout.registration,
    name: scout.name,
    status: PayerStatus.PENDING
  }));
}

export const isoToBrDate = (date: string) => {
  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
}


export const calculateAge = (date: string) => {
  const now = new Date();
  const [day, month, year] = date?.split("/");

  const birthDate = new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  );

  return differenceInYears(now, birthDate);
}

export const verifyCategoryBasedInAge = (age: number) => {
  let category: ScoutCategoryType = ScoutCategoryType.LOBINHO;

  if (age >= 11 && age < 15) category = ScoutCategoryType.ESCOTEIRO;
  else if (age >= 15 && age < 18) category = ScoutCategoryType.SENIOR;
  else if (age >= 18 && age < 22) category = ScoutCategoryType.PIONEIRO;

  return category;
}


