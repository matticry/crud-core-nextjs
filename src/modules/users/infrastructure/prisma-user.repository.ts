import { prisma } from "@/shared/infrastructure/database/prisma.client";
import { UserRepository } from "../domain/user.repository";
import { User } from "../domain/user.entity";

export class PrismaUserRepository implements UserRepository {
  async findAll(): Promise<User[]> {
    const users = await prisma.user.findMany();
    return users.map((u: { id: string; name: string; lastname: string; dni: string; email: string; password: string; status: boolean }) => ({
      id: u.id,
      name: u.name,
      lastname: u.lastname,
      dni: u.dni,
      email: u.email,
      password: u.password,
      status: u.status,
    }));
  }

  async findById(id: string): Promise<User | null> {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return null;
    return {
      id: user.id,
      name: user.name,
      lastname: user.lastname,
      dni: user.dni,
      email: user.email,
      password: user.password,
      status: user.status,
    };
  }

  async findByDni(dni: string): Promise<User | null> {
    const user = await prisma.user.findFirst({ where: { dni } });
    if (!user) return null;
    return {
      id: user.id,
      name: user.name,
      lastname: user.lastname,
      dni: user.dni,
      email: user.email,
      password: user.password,
      status: user.status,
    };
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await prisma.user.findFirst({ where: { email } });
    if (!user) return null;
    return {
      id: user.id,
      name: user.name,
      lastname: user.lastname,
      dni: user.dni,
      email: user.email,
      password: user.password,
      status: user.status,
    };
  }

  async create(data: {
    name: string;
    lastname: string;
    dni: string;
    email: string;
    password: string;
    status?: boolean;
  }): Promise<User> {
    const user = await prisma.user.create({
      data: {
        name: data.name,
        lastname: data.lastname,
        dni: data.dni,
        email: data.email,
        password: data.password,
        status: data.status ?? true,
      },
    });
    return {
      id: user.id,
      name: user.name,
      lastname: user.lastname,
      dni: user.dni,
      email: user.email,
      password: user.password,
      status: user.status,
    };
  }

  async update(
    id: string,
    data: {
      name?: string;
      lastname?: string;
      dni?: string;
      email?: string;
      password?: string;
      status?: boolean;
    }
  ): Promise<User | null> {
    const user = await prisma.user.update({
      where: { id },
      data: {
        name: data.name,
        lastname: data.lastname,
        dni: data.dni,
        email: data.email,
        password: data.password,
        status: data.status,
      },
    });
    if (!user) return null;
    return {
      id: user.id,
      name: user.name,
      lastname: user.lastname,
      dni: user.dni,
      email: user.email,
      password: user.password,
      status: user.status,
    };
  }

  async delete(id: string): Promise<void> {
    await prisma.user.delete({ where: { id } });
  }
}