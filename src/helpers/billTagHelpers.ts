import { Pool, PoolConnection, ResultSetHeader } from 'mysql2/promise';
import { logUnexpectedError } from '../logs/errorLogger';
import { Request } from 'express';
import { sanitizeBillTags } from '../util/validation/billTagsValidation';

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

export async function handleBillTagsReconciliationHelper(
  executor: PoolConnection,
  req: Request,
  data: {
    billId: number;
    tags: string[];
  }
): Promise<boolean> {
  const { billId, tags } = data;

  try {
    await executor.execute<ResultSetHeader>(
      `DELETE FROM
        bill_tags
      WHERE
        bill_id = ?;`,
      [billId]
    );

    const sanitizedTags: [number, string][] = sanitizeBillTags(tags, billId);
    const tagsInserted: boolean =
      sanitizedTags.length === 0
        ? true
        : await insertBillTagsHelper(executor, req, { sanitizedTags });

    if (!tagsInserted) {
      await logUnexpectedError({
        err: null,
        req,
        helperName: handleBillTagsReconciliationHelper.name,
        description: 'Failed to insert bill_tags rows.',
      });
    }

    return tagsInserted;
  } catch (err: unknown) {
    console.log(err);
    await logUnexpectedError({ err, req, helperName: handleBillTagsReconciliationHelper.name });

    return false;
  }
}
