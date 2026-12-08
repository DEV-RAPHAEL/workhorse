import {defineField, defineType} from 'sanity'

export const service = defineType({
  name: 'service',
  title: 'Service',
  type: 'document',
  orderings: [{title: 'Display order', name: 'displayOrder', by: [{field: 'order', direction: 'asc'}]}],
  fields: [
    defineField({name: 'title', title: 'Title', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'slug', title: 'Slug', type: 'slug', options: {source: 'title', maxLength: 96}, validation: (rule) => rule.required()}),
    defineField({name: 'order', title: 'Display order', type: 'number', validation: (rule) => rule.required().integer().min(1)}),
    defineField({name: 'image', title: 'Service image', type: 'image', options: {hotspot: true}, validation: (rule) => rule.required()}),
    defineField({name: 'imagePosition', title: 'Image position', type: 'string', initialValue: 'center 32%'}),
    defineField({name: 'blurb', title: 'Short description', type: 'text', rows: 3, validation: (rule) => rule.required()}),
    defineField({
      name: 'body',
      title: 'Service description',
      type: 'array',
      of: [{type: 'block', styles: [{title: 'Normal', value: 'normal'}], lists: [], marks: {annotations: [], decorators: [{title: 'Strong', value: 'strong'}, {title: 'Emphasis', value: 'em'}]}}],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({name: 'scope', title: 'Scope of work', type: 'array', of: [{type: 'string'}], validation: (rule) => rule.required().min(1)}),
  ],
  preview: {select: {title: 'title', subtitle: 'slug.current', media: 'image'}},
})
