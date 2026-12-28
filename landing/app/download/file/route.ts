import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';
import downloadLink, { System } from '../../../shop/downloadLink';
import { countDownload } from '../../../shop/purchases';

/**
 * Only a button press gets here, so opening or previewing a link never uses up a download.
 * worker.ts answers the link that this leads to.
 */
export async function POST(request: NextRequest) {
  const form = await request.formData();
  const session = String(form.get('session'));
  const system = form.get('system') === System.Windows ? System.Windows : System.Mac;
  const isAllowed = await countDownload(session);
  redirect(isAllowed ? downloadLink(system) : `/download?session=${encodeURIComponent(session)}`);
}
