import mongoose from 'mongoose';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

//aqui eu extendo o global com mongooseCache
declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache;
}

let cached: { mongoose: MongooseCache } = (global as any).mongooseCache || { mongoose: { conn: null, promise: null } };

//atribuo o valor ao ambiente global
(global as any).mongooseCache = cached;

const config = useRuntimeConfig(); //isso é conf no nuxt.config.ts
const isProd = process.env.NODE_ENV === 'production';

const MONGODB_URI = isProd ? config.mongodbUriProd : config.mongodbUriDev;

if (!MONGODB_URI) {
  throw new Error('Por favor defina a variável de ambiente MONGODB_URI para o ambiente atual');
}

async function connectToDatabase() {
  //se já tem conexão então retorna
  if (cached.mongoose.conn) {
    return cached.mongoose.conn;
  }

  //ou se tem promisse pendente, criar uma nova
  if (!cached.mongoose.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.mongoose.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      return mongoose;
    });
  }

  try {
    cached.mongoose.conn = await cached.mongoose.promise;
  } catch (e) {
    cached.mongoose.promise = null;
    throw e;
  }

  return cached.mongoose.conn;
}

export default connectToDatabase;