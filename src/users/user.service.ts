import bcrypt from 'bcryptjs';
import { db } from '../_helpers/db';
import { Role } from '../_helpers/role';
import { User, UserCreationAttributes } from './user.model';

export const userService = {
  getAll,
  getById,
  create,
  update,
  delete: _delete,
};

async function getAll(): Promise<User[]> {
  return await db.User.findAll();
}

async function getById(id: number): Promise<User> {
  return await getUser(id);
}

async function create(params: UserCreationAttributes & { password: string }): Promise<void> {
  // Check if email already exists
  const existingUser = await db.User.findOne({ where: { email: params.email } });
  if (existingUser) {
    throw new Error(`Email "${params.email}" is already registered`);
  }

  // Hash password
  const passwordHash = await bcrypt.hash(params.password, 10);

  // Create user (exclude password from saved fields)
  await db.User.create({
    ...params,
    passwordHash,
    role: params.role || Role.User,
  } as UserCreationAttributes);
}

async function update(id: number, params: any): Promise<void> {
  const user = await getUser(id);

  // Check if email is being changed and already exists
  if (params.email && params.email !== user.email) {
    const existingUser = await db.User.findOne({ where: { email: params.email } });
    if (existingUser) {
      throw new Error(`Email "${params.email}" is already registered`);
    }
  }

  // Hash password if provided
  if (params.password) {
    params.passwordHash = await bcrypt.hash(params.password, 10);
  }

  // Update user
  Object.assign(user, params);
  await user.save();
}

async function _delete(id: number): Promise<void> {
  const user = await getUser(id);
  await user.destroy();
}

// Helper function
async function getUser(id: number): Promise<User> {
  const user = await db.User.findByPk(id);
  if (!user) throw new Error('User not found');
  return user;
}