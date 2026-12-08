import {defineField, defineType} from 'sanity'

export const post = defineType({
  name: 'post',
  title: 'Blog post',
  type: 'document',
  orderings: [{title: 'Newest first', name: 'publishedDate', by: [{field: 'publishedAt', direction: 'desc'}]}],
  fields: [
    defineField({name: 'title', title: 'Title', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'slug', title: 'Slug', type: 'slug', options: {source: 'title', maxLength: 96}, validation: (rule) => rule.required()}),
    defineField({name: 'category', title: 'Category', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'publishedAt', title: 'Publication date', type: 'datetime', validation: (rule) => rule.required()}),
    defineField({name: 'readTime', title: 'Read time', type: 'string', initialValue: '5 min'}),
    defineField({name: 'excerpt', title: 'Excerpt', type: 'text', rows: 3, validation: (rule) => rule.required()}),
    defineField({name: 'mainImage', title: 'Featured image', type: 'image', options: {hotspot: true}}),
    defineField({
      name: 'body',
      title: 'Article body',
      type: 'array',
      of: [{type: 'block', styles: [{title: 'Normal', value: 'normal'}, {title: 'Heading 2', value: 'h2'}, {title: 'Heading 3', value: 'h3'}], lists: [{title: 'Bullet', value: 'bullet'}, {title: 'Numbered', value: 'number'}]}],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({name: 'published', title: 'Published on website', type: 'boolean', initialValue: false}),
  ],
  preview: {select: {title: 'title', subtitle: 'category', media: 'mainImage'}},
})
