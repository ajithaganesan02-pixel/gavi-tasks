import { z } from 'zod';

export const TaskFormSchema = z.object({
  title: z.string().min(1, 'Task title is required').max(200, 'Title too long'),
  description: z.string().optional().default(''),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  category: z.string().min(1, 'Category is required'),
  dueDate: z.string().optional().default(''),
  assignedTo: z.string().optional().default('Suganya'),
  enableReminder: z.boolean().optional().default(true),
  reminderTime: z.string().optional().default('09:00'),
  reminderType: z
    .enum(['on_due_date', '1_day_before', '1_hour_before', 'custom'])
    .optional()
    .default('on_due_date'),
});

export type TaskFormData = z.infer<typeof TaskFormSchema>;

export const CategoryFormSchema = z.object({
  name: z.string().min(1, 'Category name is required').max(64, 'Name too long'),
  icon: z.string().default('💼'),
  color: z.string().default('#3b82f6'),
  description: z.string().optional().default(''),
});

export type CategoryFormData = z.infer<typeof CategoryFormSchema>;
