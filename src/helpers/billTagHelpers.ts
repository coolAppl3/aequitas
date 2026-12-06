import { Pool, PoolConnection, ResultSetHeader } from 'mysql2/promise';
import { logUnexpectedError } from '../logs/errorLogger';
import { Request } from 'express';

export async function insertBillTagsHelper(
  executor: Pool | PoolConnection,
  req: Request,
  data: {
    sanitizedTags: [number, string][];
  }
): Promise<boolean> {
  const { sanitizedTags } = data;

  try {
    await executor.query<ResultSetHeader>(
      `INSERT INTO bill_tags (
        bill_id,
        tag_name
      ) VALUES ?;`,
      [sanitizedTags]
    );

    return true;
  } catch (err: unknown) {
    console.log(err);
    await logUnexpectedError({ err, req, helperName: insertBillTagsHelper.name });

    return false;
  }
}
