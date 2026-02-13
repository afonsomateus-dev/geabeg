import * as yup from 'yup';
import { calculateAge } from '../../../utils/helpers';

const responsibleSchema = yup.object({
  name: yup.string().required("Nome do responsável é obrigatório"),
  contact: yup.string().required("Contato do responsável é obrigatório")
})

const addressSchema = yup.object({
  cep: yup.string().required("CEP é obrigatório"),
  address: yup.string().required("Endereço é obrigatório"),
  uf: yup.string().required("Estado é obrigatório"),
  city: yup.string().required("Cidade é obrigatória"),
})

export const scoutSchema = yup.object({
  name: yup.string().required("Nome é obrigatório"),
  category: yup.string<'lobinho' | 'escoteiro' | 'senior' | 'pioneiro'>().required("Categoria é obrigatório"),
  cpf: yup.string().required("CPF é obrigatório"),
  phoneNumber: yup.string().required("Telefone é obrigatório"),
  rg: yup.string().required("RG é obrigatório"),
  birthDate: yup.string().required("Data de nascimento é obrigatório").test({
    message: "Idade inválida",
    test: (value) => {
      const age = calculateAge(value);

      if (age >= 6 && age < 22) return true;

      return false;
    }
  }),
  responsible1: responsibleSchema.required(),
  responsible2: responsibleSchema.required(),
  address: addressSchema
})
