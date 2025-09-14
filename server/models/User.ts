import mongoose, { Schema } from 'mongoose';

export interface IUser {
  _id: mongoose.Types.ObjectId;
  email: string;
  password: string;
  avatarUrl?: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  avatarUrl: {
    type: String,
  },
  name: {
    type: String,
    required: true,
  },
}, { timestamps: true });


const User: mongoose.Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', userSchema);
export default User;