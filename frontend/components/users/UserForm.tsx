'use client';

import { Controller, type Resolver, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Role, UserAccount } from '@/lib/types';
import { userCreateSchema, userUpdateSchema, type UserFormInput } from '@/lib/validations/user';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Props {
  initial?: UserAccount;
  roles: Role[];
  onSubmit: (data: UserFormInput) => Promise<void>;
  onCancel: () => void;
}

export default function UserForm({ initial, roles, onSubmit, onCancel }: Props) {
  const schema = initial ? userUpdateSchema : userCreateSchema;
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<UserFormInput>({
    resolver: zodResolver(schema) as Resolver<UserFormInput>,
    defaultValues: {
      name: initial?.name || '',
      email: initial?.email || '',
      password: '',
      roleId: initial?.roleId || '',
      platformRole: initial?.platformRole === 'ADMIN' ? 'ADMIN' : 'USER',
    },
  });

  return (
    <form className="entity-form" onSubmit={handleSubmit(onSubmit)}>
      <div className="form-grid">
        <div>
          <Label>Name</Label>
          <Input {...register('name')} />
          {errors.name && <p className="entity-form__error">{errors.name.message}</p>}
        </div>
        <div>
          <Label>Email</Label>
          <Input type="email" disabled={!!initial} {...register('email')} />
          {errors.email && <p className="entity-form__error">{errors.email.message}</p>}
        </div>
        {!initial && (
          <div>
            <Label>Password</Label>
            <Input type="password" {...register('password')} />
            {errors.password && <p className="entity-form__error">{errors.password.message}</p>}
          </div>
        )}
        <div>
          <Label>Role</Label>
          <Controller
            control={control}
            name="roleId"
            render={({ field }) => (
              <Select value={field.value || ''} onValueChange={field.onChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem key={role.id} value={role.id}>
                      {role.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.roleId && <p className="entity-form__error">{errors.roleId.message}</p>}
        </div>
        <div>
          <Label>Platform Access</Label>
          <Controller
            control={control}
            name="platformRole"
            render={({ field }) => (
              <Select value={field.value || 'USER'} onValueChange={field.onChange}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USER">User</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {errors.platformRole && <p className="entity-form__error">{errors.platformRole.message}</p>}
        </div>
      </div>
      <div className="form-modal__footer">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {initial ? 'Save changes' : 'Create user'}
        </Button>
      </div>
    </form>
  );
}
