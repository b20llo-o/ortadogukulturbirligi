import { useEffect, useRef } from 'react'
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import TextAlign from '@tiptap/extension-text-align'
import Placeholder from '@tiptap/extension-placeholder'
import {
  AlignCenter, AlignLeft, AlignRight, Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Minus,
  Quote, Redo2, RemoveFormatting, Strikethrough, Underline, Undo2,
} from 'lucide-react'
import { toast } from 'sonner'
import { uploadMedia } from '../lib/storage'
import { cn } from '../lib/utils'
import { useLang } from '../lib/i18n'

function Btn({ on, active, children, title }: { on: () => void; active?: boolean; children: React.ReactNode; title: string }) {
  return (
    <button type="button" title={title} onMouseDown={(e) => { e.preventDefault(); on() }} className={cn('grid size-8 place-items-center rounded-lg transition', active ? 'bg-navy-700 text-gold-400' : 'text-navy-600 hover:bg-navy-100')}>
      {children}
    </button>
  )
}

function Toolbar({ editor }: { editor: Editor }) {
  const { t } = useLang()
  const file = useRef<HTMLInputElement>(null)
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive('bold'), italic: e.isActive('italic'), underline: e.isActive('underline'), strike: e.isActive('strike'),
      h2: e.isActive('heading', { level: 2 }), h3: e.isActive('heading', { level: 3 }), ul: e.isActive('bulletList'), ol: e.isActive('orderedList'),
      quote: e.isActive('blockquote'), link: e.isActive('link'),
      left: e.isActive({ textAlign: 'left' }), center: e.isActive({ textAlign: 'center' }), right: e.isActive({ textAlign: 'right' }),
    }),
  })
  const link = () => {
    const prev = editor.getAttributes('link').href as string | undefined
    const url = prompt(t('admin.linkPrompt'), prev || 'https://')
    if (url === null) return
    if (!url) editor.chain().focus().unsetLink().run()
    else editor.chain().focus().extendMarkRange('link').setLink({ href: url, target: '_blank' }).run()
  }
  const image = async (f?: File) => {
    if (!f) return
    const id = toast.loading(t('admin.uploading'))
    try {
      const url = await uploadMedia(f, 'content')
      editor.chain().focus().setImage({ src: url }).run()
      toast.success(t('admin.uploaded'), { id })
    } catch (e) {
      toast.error((e as Error).message, { id })
    }
  }
  return (
    <div className="sticky top-0 z-10 flex flex-wrap gap-0.5 border-b border-navy-100 bg-navy-50/80 p-1.5 backdrop-blur">
      <Btn title="Bold" on={() => editor.chain().focus().toggleBold().run()} active={s.bold}><Bold className="size-4" /></Btn>
      <Btn title="Italic" on={() => editor.chain().focus().toggleItalic().run()} active={s.italic}><Italic className="size-4" /></Btn>
      <Btn title="Underline" on={() => editor.chain().focus().toggleUnderline().run()} active={s.underline}><Underline className="size-4" /></Btn>
      <Btn title="Strike" on={() => editor.chain().focus().toggleStrike().run()} active={s.strike}><Strikethrough className="size-4" /></Btn>
      <span className="mx-1 w-px bg-navy-200" />
      <Btn title="H2" on={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={s.h2}><Heading2 className="size-4" /></Btn>
      <Btn title="H3" on={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={s.h3}><Heading3 className="size-4" /></Btn>
      <Btn title="List" on={() => editor.chain().focus().toggleBulletList().run()} active={s.ul}><List className="size-4" /></Btn>
      <Btn title="Numbered" on={() => editor.chain().focus().toggleOrderedList().run()} active={s.ol}><ListOrdered className="size-4" /></Btn>
      <Btn title="Quote" on={() => editor.chain().focus().toggleBlockquote().run()} active={s.quote}><Quote className="size-4" /></Btn>
      <Btn title="Line" on={() => editor.chain().focus().setHorizontalRule().run()}><Minus className="size-4" /></Btn>
      <span className="mx-1 w-px bg-navy-200" />
      <Btn title="Right" on={() => editor.chain().focus().setTextAlign('right').run()} active={s.right}><AlignRight className="size-4" /></Btn>
      <Btn title="Center" on={() => editor.chain().focus().setTextAlign('center').run()} active={s.center}><AlignCenter className="size-4" /></Btn>
      <Btn title="Left" on={() => editor.chain().focus().setTextAlign('left').run()} active={s.left}><AlignLeft className="size-4" /></Btn>
      <span className="mx-1 w-px bg-navy-200" />
      <Btn title="Link" on={link} active={s.link}><Link2 className="size-4" /></Btn>
      <Btn title="Image" on={() => file.current?.click()}><ImagePlus className="size-4" /></Btn>
      <Btn title="Clear" on={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}><RemoveFormatting className="size-4" /></Btn>
      <span className="mx-1 w-px bg-navy-200" />
      <Btn title="Undo" on={() => editor.chain().focus().undo().run()}><Undo2 className="size-4" /></Btn>
      <Btn title="Redo" on={() => editor.chain().focus().redo().run()}><Redo2 className="size-4" /></Btn>
      <input ref={file} type="file" accept="image/*" className="hidden" onChange={(e) => { image(e.target.files?.[0]); e.target.value = '' }} />
    </div>
  )
}

export default function RichEditor({ value, onChange, placeholder }: { value: string; onChange: (html: string) => void; placeholder?: string }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ link: { openOnClick: false, autolink: true }, heading: { levels: [2, 3] } }),
      Image.configure({ HTMLAttributes: { loading: 'lazy' } }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({ placeholder: placeholder || '…' }),
    ],
    content: value,
    immediatelyRender: true,
    editorProps: { attributes: { class: 'prose-rich px-4 py-3 max-w-none' } },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? '' : e.getHTML()),
  })
  useEffect(() => {
    if (editor && value !== editor.getHTML() && !editor.isFocused) editor.commands.setContent(value || '', { emitUpdate: false })
  }, [value, editor])
  if (!editor) return null
  return (
    <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white focus-within:border-gold-400 focus-within:ring-4 focus-within:ring-gold-400/20">
      <Toolbar editor={editor} />
      <EditorContent editor={editor} className="max-h-[520px] overflow-y-auto" />
    </div>
  )
}
