import mongoose, { Schema, Types, Model } from 'mongoose';

export interface INote {
  _id: Types.ObjectId;
  title: string;
  contentHtml: string;
  contentText: string;
  userId: Types.ObjectId;
  folderId?: Types.ObjectId | null;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const noteSchema = new Schema<INote>({
  title: {
    type: String,
    required: [true, 'O título da nota é obrigatório'],
    trim: true,
    maxlength: [200, 'O título não pode exceder 200 caracteres'],
    minlength: [1, 'O título não pode ser vazio']
  },
  contentHtml: {
    type: String,
    default: ''
  },
  contentText: {
    type: String,
    required: [true, 'O conteúdo do texto textual limpo é obrigatório']
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'O ID do usuário é obrigatório']
  },
  folderId: {
    type: Schema.Types.ObjectId,
    ref: 'Folder',
    default: null
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [50, 'Cada tag não pode exceder 50 caracteres']
  }],
}, {
  timestamps: true
});

noteSchema.index({ userId: 1, folderId: 1 });
noteSchema.index({ userId: 1, createdAt: -1 });
noteSchema.index(
  { title: 'text', contentText: 'text', tags: 'text' },
  {
    weights: {
      title: 5,
      contentText: 4,
      tags: 3,
    },
    name: 'TextIndex_Notes'
  }
);

const Note: Model<INote> = mongoose.models.Note as Model<INote> || mongoose.model<INote>('Note', noteSchema);

export default Note;