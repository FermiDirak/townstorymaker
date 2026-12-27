import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';
import downloadLink from '../../../shop/downloadLink';
import { countDownload } from '../../../shop/purchases';

/** Only a button press gets here, so opening or previewing a link never uses up a download. */
export async function POST(request: NextRequest) {
  const session = String((await request.formData()).get('session'));
  const isAllowed = await countDownload(session);
  redirect(isAllowed ? await downloadLink() : `/download?session=${encodeURIComponent(session)}`);
}
