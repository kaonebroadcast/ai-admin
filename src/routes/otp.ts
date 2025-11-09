import crypto from 'crypto';

const OTP_LENGTH = 6;
const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_ATTEMPTS = 5;
const BLOCK_MS = 15 * 60 * 1000; // 15 minutes
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function genOTP(): string {
  const n = crypto.randomInt(0, 10 ** OTP_LENGTH);
  return n.toString().padStart(OTP_LENGTH, '0');
}

function sha256(value: string) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export const otpEndpoints = [
  {
    path: '/otp/request',
    method: 'post',
    handler: async (req: any, res: any) => {
      try {
        const email = (req.body?.email as string)?.trim().toLowerCase();
        if (!email) {
          return res.status(400).json({ error: 'Email is required' });
        }

        const now = Date.now();
        const Users = req.payload;
        // Find or create website user
        const existing = await Users.find({ collection: 'website-users', where: { email: { equals: email } }, limit: 1, overrideAccess: true });
        const userDoc = existing?.docs?.[0];

        // Check rate-limit block
        if (userDoc?.blockedUntil) {
          const blockedUntil = new Date(userDoc.blockedUntil).getTime();
          if (blockedUntil > now) {
            return res.status(429).json({ error: 'Too many attempts, please try again later' });
          }
        }

        const otp = genOTP();
        const otpHash = sha256(otp + (process.env.WEBSITE_OTP_SECRET || 'default-secret'));
        const otpExpires = new Date(now + OTP_TTL_MS).toISOString();

        if (userDoc) {
          await Users.update({
            collection: 'website-users',
            id: userDoc.id,
            data: {
              otpHash,
              otpExpires,
              otpAttempts: 0,
              blockedUntil: null,
            },
            overrideAccess: true,
          });
        } else {
          await Users.create({
            collection: 'website-users',
            data: {
              email,
              otpHash,
              otpExpires,
              otpAttempts: 0,
            },
            overrideAccess: true,
          });
        }

        // Send email via configured email adapter if present; otherwise log to console
        try {
          if (typeof Users.sendEmail === 'function') {
            await Users.sendEmail({
              to: email,
              subject: 'Your OTP Code',
              html: `<p>Your verification code is <strong>${otp}</strong>. It will expire in 5 minutes.</p>`,
            });
          } else {
            // Dev fallback
            // eslint-disable-next-line no-console
            console.log(`[OTP][DEV] Code for ${email}: ${otp}`);
          }
        } catch (e) {
          // eslint-disable-next-line no-console
          console.warn('[OTP] Email send failed, falling back to console. Error:', e);
          // eslint-disable-next-line no-console
          console.log(`[OTP][FALLBACK] Code for ${email}: ${otp}`);
        }

        return res.json({ success: true });
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error(err);
        return res.status(500).json({ error: 'Internal server error' });
      }
    },
  },
  {
    path: '/otp/verify',
    method: 'post',
    handler: async (req: any, res: any) => {
      try {
        const email = (req.body?.email as string)?.trim().toLowerCase();
        const otp = (req.body?.otp as string)?.trim();
        if (!email || !otp) {
          return res.status(400).json({ error: 'Email and OTP are required' });
        }

        const now = Date.now();
        const Users = req.payload;
        const existing = await Users.find({ collection: 'website-users', where: { email: { equals: email } }, limit: 1 });
        const userDoc = existing?.docs?.[0];
        if (!userDoc) {
          return res.status(400).json({ error: 'Invalid email or OTP' });
        }

        if (userDoc.blockedUntil) {
          const blockedUntil = new Date(userDoc.blockedUntil).getTime();
          if (blockedUntil > now) {
            return res.status(429).json({ error: 'Too many attempts, please try again later' });
          }
        }

        if (!userDoc.otpHash || !userDoc.otpExpires) {
          return res.status(400).json({ error: 'OTP expired or not requested' });
        }

        const exp = new Date(userDoc.otpExpires).getTime();
        if (exp < now) {
          await Users.update({ collection: 'website-users', id: userDoc.id, data: { otpHash: null, otpExpires: null }, overrideAccess: true });
          return res.status(400).json({ error: 'OTP expired, request a new one' });
        }

        const candidateHash = sha256(otp + (process.env.WEBSITE_OTP_SECRET || 'default-secret'));
        const match = candidateHash === userDoc.otpHash;
        if (!match) {
          const attempts = (userDoc.otpAttempts || 0) + 1;
          const data: Record<string, any> = { otpAttempts: attempts };
          if (attempts >= MAX_ATTEMPTS) {
            data.blockedUntil = new Date(now + BLOCK_MS).toISOString();
          }
          await Users.update({ collection: 'website-users', id: userDoc.id, data, overrideAccess: true });
          return res.status(400).json({ error: 'Invalid OTP' });
        }

        // Success: clear OTP, set session
        const sessionToken = crypto.randomBytes(32).toString('hex');
        const sessionExpires = new Date(now + SESSION_TTL_MS).toISOString();
        const updated = await Users.update({
          collection: 'website-users',
          id: userDoc.id,
          data: {
            otpHash: null,
            otpExpires: null,
            otpAttempts: 0,
            blockedUntil: null,
            sessionToken,
            sessionExpires,
            lastLogin: new Date().toISOString(),
          },
          overrideAccess: true,
        });

        // Set httpOnly cookie
        const isProd = process.env.NODE_ENV === 'production';
        res.cookie('website_session', sessionToken, {
          httpOnly: true,
          sameSite: 'lax',
          secure: isProd,
          maxAge: SESSION_TTL_MS,
          path: '/',
        });

        return res.json({ success: true, user: { id: updated?.id || userDoc.id, email: userDoc.email, name: userDoc.name } });
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error(err);
        return res.status(500).json({ error: 'Internal server error' });
      }
    },
  },
];
