import { User } from "./user.entity";

export interface UserRepository {
  findAll(): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  findByDni(dni: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  create(data: { name: string; lastname: string; dni: string; email: string; password: string; status?: boolean }): Promise<User>;
  update(id: string, data: { name?: string; lastname?: string; dni?: string; email?: string; password?: string; status?: boolean }): Promise<User | null>;
  delete(id: string): Promise<void>;
}