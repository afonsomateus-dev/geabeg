import { Button, Label, Select, Spinner, TextInput } from "flowbite-react";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { HiCheck } from "react-icons/hi";
import type { ScoutFormInputs } from "../../../types/scout";
import { scoutCategories, ufs } from "../../../utils/constants";
import { useEffect } from "react";
import { viaCepAPI } from "../../../services/api";
import { calculateAge, maskCEP, maskCPF, maskDate, maskPhone, mountStudentPayload, verifyCategoryBasedInAge } from "../../../utils/helpers";
import { useStudents } from "../../../hooks/useStudents";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router";
import { yupResolver } from "@hookform/resolvers/yup"
import { scoutSchema } from "./schema";

export const ScoutForm = () => {
  const {
    register,
    control,
    setValue,
    handleSubmit,
    reset,
    formState: { errors, touchedFields, isDirty }
  } = useForm<ScoutFormInputs>({
    resolver: yupResolver(scoutSchema),
    mode: "onChange"
  });

  const cep = useWatch({
    control,
    name: "address.cep",
  });

  const birthDate = useWatch({
    control,
    name: "birthDate",
  });

  const { loading, createStudent, getStudent, updateStudent } = useStudents();
  const { student_id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (!student_id) return;

    async function fetchStudent() {
      const scout = await getStudent(student_id!);
      if (!scout) return;

      reset({
        name: scout.name,
        category: scout.category,
        cpf: maskCPF(scout.cpf!) ?? '',
        phoneNumber: maskPhone(scout.phoneNumber!) ?? '',
        rg: scout.rg,
        birthDate: scout.birthDate,
        responsible1: {
          name: scout.responsible1?.name ?? '',
          contact: maskPhone(scout.responsible1?.contact!) ?? '',
        },
        responsible2: {
          name: scout.responsible2?.name ?? '',
          contact: maskPhone(scout.responsible2?.contact!) ?? '',
        },
        address: {
          city: scout.address?.city ?? '',
          uf: scout.address?.uf ?? '',
          address: scout.address?.address ?? '',
          complement: scout.address?.complement ?? '',
          landmark: scout.address?.landmark ?? '',
          cep: maskCEP(scout.address?.cep!) ?? '',
        },
      });
    }

    fetchStudent();
  }, [student_id, getStudent, setValue, reset])
 
  useEffect(() => {
      if (!cep) return;

      const cleanCEP = cep.replace(/\D/g, "");

      if (cleanCEP.length !== 8) return;

      async function searchAddressByCep() {
        try {
          const response = await viaCepAPI.get(`${cleanCEP}/json`);

          const data = response.data;

          if (data) {
            setValue("address.city", data.localidade, {shouldValidate: true});
            setValue("address.uf", data.uf, {shouldValidate: true});
            setValue("address.address", data.logradouro, {shouldValidate: true});
          }
        } catch (err) {
          console.error("Erro ao buscar CEP", err);
        }
      }

    searchAddressByCep();
  }, [cep, setValue]);

  useEffect(() => {    
    if (!birthDate) return;
    if (birthDate.length !== 10) return;
    
    const age = calculateAge(birthDate);
    console.log(age);
    if (age < 6 || age >= 22) return;
    
    const category = verifyCategoryBasedInAge(age);

    setValue("category", category)
  }, [birthDate, setValue])

  useEffect(() => {
    console.log(errors, touchedFields)
  }, [errors, touchedFields])


  const onSubmit: SubmitHandler<ScoutFormInputs> = async (data) => {
    try {
      const payload = mountStudentPayload(data);

      if (student_id) {
        await updateStudent(student_id, mountStudentPayload(data));

        return toast.success("Estudante atualizado com sucesso!");
      }

      await createStudent(payload);

      return toast.success("Estudante criado com sucesso!");
    } catch (error) {
      console.log(error);
      return toast.error("Erro ao criar estudante!");
    } finally {
      navigate("/membros");
    }
  }

  return (
    <form 
      className="flex w-full h-auto py-5 pr-5 bg-primary"
      onSubmit={handleSubmit(onSubmit)}
    >
      {/* <div className="flex-1 flex flex-col items-center h-full gap-5  ">
        <InputImage />
        <div className="w-[223px] flex-1 min-h-0 flex flex-col">
          <div className="mb-2 block">
            <Label 
              htmlFor="comment"
              className="font-bold text-xl"
            >
              Tipo sanguíneo / Alergias / Observações:
            </Label>
          </div>
          <Textarea 
            className="max-w-md flex-1 min-h-0 flex flex-col"
            id="comment" 
            placeholder="Escreva..." 
            {...register("observations")}
          />
        </div>
      </div> */}

      <div className="flex-5 flex flex-col items-center justify-evenly gap-3 h-full rounded-2xl p-4">
        <div className="flex w-full gap-2">
          <div className="flex-2">
            <div className="mb-2 block">
              <Label htmlFor="name">Nome</Label>
            </div>
            <TextInput 
              id="name" 
              type="text" 
              placeholder="Ex: José Silva" 
              {...register("name")}
            />
            {
              touchedFields.name && 
              errors.name && 
              <span className="text-red-500">{errors.name.message}</span>
            }
          </div>
          <div className="flex-1">
            <div className="mb-2 block">
              <Label htmlFor="cpf">CPF</Label>
            </div>
            <TextInput 
              id="cpf" 
              type="text" 
              placeholder="Ex: 111.111.111-11" 
              {...register("cpf", {
                onChange: (e) => {
                  e.target.value = maskCPF(e.target.value);
                },
              })}
            />
            {
              touchedFields.cpf && 
              errors.cpf && 
              <span className="text-red-500">{errors.cpf.message}</span>
            }
          </div>
        </div>

        <div className="flex w-full gap-2">
          <div className="flex-1">
            <div className="mb-2 block">
              <Label htmlFor="rg">RG</Label>
            </div>
            <TextInput 
              id="rg" 
              type="text" 
              placeholder="Ex: 111111111" 
              {...register("rg")}
            />
            {
              touchedFields.rg && 
              errors.rg && 
              <span className="text-red-500">{errors.rg.message}</span>
            }
          </div>
          <div className="flex-1">
            <div className="mb-2 block">
              <Label htmlFor="contact1">Telefone</Label>
            </div>
            <TextInput 
              id="contact1" 
              type="text" 
              placeholder="Ex: (85) 99999-9999" 
              {...register("phoneNumber", {
                onChange: (e) => {
                  e.target.value = maskPhone(e.target.value);
                },
              })}
            />
            {
              touchedFields.phoneNumber && 
              errors.phoneNumber && 
              <span className="text-red-500">{errors.phoneNumber.message}</span>
            }
          </div>

        </div>

        <div className="flex w-full gap-2">
          <div className="flex-1">
            <div className="mb-2 block">
              <Label htmlFor="birthdate">Data de Nascimento</Label>
            </div>
            <TextInput
              type="text"
              placeholder="DD/MM/AAAA"
              {...register("birthDate", {
                onChange: (e) => {
                  e.target.value = maskDate(e.target.value);
                }
              })}
            />
            {
              touchedFields.birthDate && 
              errors.birthDate && 
              <span className="text-red-500">{errors.birthDate.message}</span>
            }
          </div>
          <div className="flex-1">
            <div className="mb-2 block">
              <Label htmlFor="category">Categoria</Label>
            </div>
            <Select 
              id="scout-types"
              defaultValue=""
              {...register("category")}
              disabled
            >
              <option value="" disabled>
                Selecione uma categoria
              </option>
              {
                scoutCategories.map((category, index) => (
                  <option 
                    key={`${category.label}-${index}`}
                    value={category.value}
                  >
                    {category.label}
                  </option>
                ))
              }
            </Select>
          </div>
        </div>

        <div className="flex w-full gap-2">
          <div className="flex-4">
            <div className="mb-2 block">
              <Label htmlFor="responsible1">Responsável 1</Label>
            </div>
            <TextInput 
              id="responsible1" 
              type="text" 
              placeholder="Ex: Paula Souza" 
              {...register("responsible1.name")}
            />
            {
              touchedFields.responsible1?.name && 
              errors.responsible1?.name && 
              <span className="text-red-500">{errors.responsible1.name.message}</span>
            }
          </div>
          <div className="flex-1">
            <div className="mb-2 block">
              <Label htmlFor="contact1">Contato</Label>
            </div>
            <TextInput 
              id="contact1" 
              type="text" 
              placeholder="Ex: (85) 99999-9999" 
              {...register("responsible1.contact", {
                onChange: (e) => {
                  e.target.value = maskPhone(e.target.value);
                },
              })}
            />
            {
              touchedFields.responsible1?.contact && 
              errors.responsible1?.contact && 
              <span className="text-red-500">{errors.responsible1?.contact.message}</span>
            }
          </div>
        </div>

        <div className="flex w-full gap-2">
          <div className="flex-4">
            <div className="mb-2 block">
              <Label htmlFor="responsible1">Responsável 2</Label>
            </div>
            <TextInput 
              id="responsible1" 
              type="text" 
              placeholder="Ex: Rogério Souza" 
              {...register("responsible2.name")}
            />
            {
              touchedFields.responsible2?.name && 
              errors.responsible2?.name && 
              <span className="text-red-500">{errors.responsible2?.name.message}</span>
            }
          </div>
          <div className="flex-1">
            <div className="mb-2 block">
              <Label htmlFor="contact2">Contato</Label>
            </div>
            <TextInput 
              id="contact2" 
              type="text" 
              placeholder="Ex: (85) 99999-9999" 
              {...register("responsible2.contact", {
                onChange: (e) => {
                  e.target.value = maskPhone(e.target.value);
                },
              })}
            />
            {
              touchedFields.responsible2?.contact && 
              errors.responsible2?.contact && 
              <span className="text-red-500">{errors.responsible2?.contact.message}</span>
            }
          </div>
        </div>

        <div className="flex w-full gap-2">
          <div className="flex-1">
            <div className="mb-2 block">
              <Label htmlFor="cep">CEP</Label>
            </div>
            <TextInput 
              id="cep" 
              type="text" 
              placeholder="Ex: 60111-111" 
              maxLength={9}
              {...register("address.cep", {
                onChange: (e) => {
                  e.target.value = maskCEP(e.target.value);
                },
              })}
            />
            {
              touchedFields.address?.cep && 
              errors.address?.cep && 
              <span className="text-red-500">{errors.address?.cep.message}</span>
            }
          </div>
          <div className="flex-1">
            <div className="mb-2 block">
              <Label htmlFor="uf">UF</Label>
            </div>
            <Select 
              id="uf"
              defaultValue=""
              {...register("address.uf")}
            >
              <option value="" disabled>
                Selecione uma UF
              </option>
              {
                ufs.map((uf, index) => (
                  <option 
                    key={index}
                    value={uf}
                  >
                    {uf}
                  </option>
                ))
              }
            </Select>
            {
              touchedFields.address?.uf && 
              errors.address?.uf && 
              <span className="text-red-500">{errors.address?.uf.message}</span>
            }
          </div>
          <div className="flex-1">
            <div className="mb-2 block">
              <Label htmlFor="city">Cidade</Label>
            </div>
            <TextInput 
              id="city" 
              type="text" 
              placeholder="" 
              {...register("address.city")}
            />
            {
              touchedFields.address?.city && 
              errors.address?.city && 
              <span className="text-red-500">{errors.address?.city.message}</span>
            }
          </div>
        </div>

        <div className="flex w-full gap-2">
          <div className="flex-1">
            <div className="mb-2 block">
              <Label htmlFor="address">Endereço</Label>
            </div>
            <TextInput 
              id="address" 
              type="text" 
              placeholder="Ex: Av. Washington Soares, 2000" 
              {...register("address.address")}
            />
            {
              touchedFields.address?.address && 
              errors.address?.address && 
              <span className="text-red-500">{errors.address?.address.message}</span>
            }
          </div>
        </div>

        <div className="flex w-full gap-2 items-end">
          <div className="flex-1">
            <div className="mb-2 block">
              <Label htmlFor="complement">Complemento</Label>
            </div>
            <TextInput 
              id="complement" 
              type="text" 
              placeholder="Ex: Apto 505" 
              {...register("address.complement")}
            />
          </div>
          <div className="flex-1">
            <div className="mb-2 block">
              <Label htmlFor="landmark">Ponto de Referência</Label>
            </div>
            <TextInput 
              id="landmark" 
              type="text" 
              placeholder="Ex: Casa rosa" 
              {...register("address.landmark")} 
            />
          </div>
        </div>

        <div className="pb-2">      
          <Button 
            size="md"
            pill
            type="submit"
            className="bg-secondary"
            disabled={isDirty}
          >
            {
              loading ?
              <>
                <Spinner aria-label="Alternate spinner button example" size="md" />
                <span className="pl-3">Salvando...</span>
              </>
              :
              <>
                <HiCheck className="mr-2 h-5 w-5" />
                Salvar
              </>
            }          
          </Button>
        </div>
      </div>
    </form>
  );
}