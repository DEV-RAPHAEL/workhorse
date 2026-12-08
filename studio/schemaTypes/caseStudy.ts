import {defineArrayMember, defineField, defineType} from 'sanity'

export const caseStudy = defineType({
  name: 'caseStudy',
  title: 'Case study',
  type: 'document',
  orderings: [{title: 'Display order', name: 'displayOrder', by: [{field: 'order', direction: 'asc'}]}],
  fields: [
    defineField({name: 'client', title: 'Client', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'title', title: 'Project title', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'slug', title: 'Slug', type: 'slug', options: {source: 'title', maxLength: 96}, validation: (rule) => rule.required()}),
    defineField({name: 'order', title: 'Display order', type: 'number', validation: (rule) => rule.required().integer().min(1)}),
    defineField({name: 'location', title: 'Location', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'scope', title: 'Scope', type: 'string'}),
    defineField({name: 'photoLabel', title: 'Photo description', type: 'string'}),
    defineField({name: 'image', title: 'Cover image', type: 'image', options: {hotspot: true}, validation: (rule) => rule.required()}),
    defineField({
      name: 'gallery',
      title: 'Project gallery',
      type: 'array',
      of: [defineArrayMember({
        name: 'galleryImage',
        title: 'Gallery image',
        type: 'object',
        fields: [
          defineField({name: 'image', title: 'Image', type: 'image', options: {hotspot: true}, validation: (rule) => rule.required()}),
          defineField({name: 'caption', title: 'Caption', type: 'string', validation: (rule) => rule.required()}),
        ],
        preview: {select: {title: 'caption', media: 'image'}},
      })],
    }),
    defineField({name: 'brief', title: 'The brief', type: 'text', rows: 4, validation: (rule) => rule.required()}),
    defineField({name: 'approach', title: 'What we did', type: 'text', rows: 5, validation: (rule) => rule.required()}),
    defineField({name: 'outcome', title: 'Outcome', type: 'text', rows: 4, validation: (rule) => rule.required()}),
  ],
  preview: {select: {title: 'title', subtitle: 'client', media: 'image'}},
})
