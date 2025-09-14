import mongoose, { Schema, Types, Model } from 'mongoose';

export interface IFolder {
  _id: Types.ObjectId;
  title: string;
  userId: Types.ObjectId;
  parent: Types.ObjectId | null;
  children?: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const folderSchema = new Schema<IFolder>({
  title: {
    type: String,
    required: [true, 'O título da pasta é obrigatório'],
    trim: true,
    maxlength: [200, 'O título não pode exceder 200 caracteres'],
    minlength: [1, 'O título não pode ser vazio']
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'O ID do usuário é obrigatório']
  },
  parent: {
    type: Schema.Types.ObjectId,
    ref: 'Folder',
    default: null
  },
  children: [{
    type: Schema.Types.ObjectId,
    ref: 'Folder'
  }],
}, {
  timestamps: true
});

folderSchema.index({ userId: 1, parent: 1 });
folderSchema.index(
  { title: 'text' },
  {
    weights: { title: 5 },
    name: 'TextIndex_Folders'
  }
);

const Folder: Model<IFolder> = mongoose.models?.Folder as Model<IFolder> || mongoose.model<IFolder>('Folder', folderSchema);

export default Folder;