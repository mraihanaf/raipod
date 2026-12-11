import { createFileRoute } from '@tanstack/react-router'
import { CreateDatabaseForm } from '#/features/databases/create-database-form'

export const Route = createFileRoute('/_app/databases/new')({
  staticData: {
    crumbs: [
      { label: 'Database', to: '/databases' },
      { label: 'Create Database' },
    ],
  },
  component: CreateDatabaseForm,
})
