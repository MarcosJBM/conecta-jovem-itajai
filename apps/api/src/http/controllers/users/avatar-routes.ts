import { Router, raw, type RequestHandler, type Response } from 'express';
import { getDatabaseClient } from '../../../libs/prisma.js';
import { ForbiddenError } from '../../../use-cases/errors/forbidden-error.js';
import { ResourceNotFoundError } from '../../../use-cases/errors/resource-not-found.js';
import { ValidationError } from '../../../use-cases/errors/validation-error.js';
import {
  requireSession,
  requireSameOriginWrite,
} from '../../middlewares/auth.js';

const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maxBytes = 2_000_000;

const requireProfileRole: RequestHandler = (request, _response, next) => {
  if (request.auth?.role !== 'YOUTH' && request.auth?.role !== 'COMPANY')
    throw new ForbiddenError();
  next();
};

export function sendAvatar(
  response: Response,
  avatar?: { mediaType: string; content: Uint8Array } | null,
) {
  if (!avatar) throw new ResourceNotFoundError('Imagem não encontrada.');
  response.type(avatar.mediaType).send(Buffer.from(avatar.content));
}

function matchesImage(mediaType: string, content: Buffer) {
  if (mediaType === 'image/jpeg')
    return (
      content.length >= 6 &&
      content.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) &&
      content.subarray(-2).equals(Buffer.from([0xff, 0xd9]))
    );
  if (mediaType === 'image/png')
    return (
      content.length >= 33 &&
      content
        .subarray(0, 8)
        .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) &&
      content.toString('ascii', 12, 16) === 'IHDR'
    );
  return (
    content.length >= 20 &&
    content.toString('ascii', 0, 4) === 'RIFF' &&
    content.toString('ascii', 8, 12) === 'WEBP' &&
    content.readUInt32LE(4) === content.length - 8
  );
}

export const avatarRoutes = Router();
avatarRoutes.use(requireSession, requireProfileRole);

avatarRoutes.get('/', async (request, response) => {
  const avatar = await getDatabaseClient().profileAvatar.findUnique({
    where: { userId: request.auth!.id },
    select: { mediaType: true, content: true },
  });
  sendAvatar(response, avatar);
});

avatarRoutes.put(
  '/',
  requireSameOriginWrite,
  raw({ type: imageTypes, limit: maxBytes, inflate: false }),
  async (request, response) => {
    const mediaType = request.get('Content-Type')?.split(';')[0]?.toLowerCase();
    const content: unknown = request.body;
    if (
      !mediaType ||
      !imageTypes.includes(mediaType) ||
      !Buffer.isBuffer(content) ||
      !matchesImage(mediaType, content)
    )
      throw new ValidationError(
        'Selecione uma imagem JPEG, PNG ou WebP válida.',
      );
    const userId = request.auth!.id;
    await getDatabaseClient().profileAvatar.upsert({
      where: { userId },
      create: { userId, mediaType, content: Uint8Array.from(content) },
      update: { mediaType, content: Uint8Array.from(content) },
    });
    response.sendStatus(204);
  },
);

avatarRoutes.delete('/', requireSameOriginWrite, async (request, response) => {
  await getDatabaseClient().profileAvatar.deleteMany({
    where: { userId: request.auth!.id },
  });
  response.sendStatus(204);
});
