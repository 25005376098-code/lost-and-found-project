const { supabase } = require('../config/db');

function decodeJwtPayload(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  try {
    const token = authHeader.split(' ')[1];
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const payloadJson = Buffer.from(parts[1], 'base64url').toString('utf8');
    return JSON.parse(payloadJson);
  } catch (_) {
    return null;
  }
}

function extractUserId(req) {
  const fromUser =
    req.user?.id ||
    req.user?._id ||
    req.user?.userId ||
    req.user?.user_id ||
    req.user?.claimantId ||
    req.user?.claimant_id ||
    req.user?.studentId ||
    req.user?.student_id ||
    req.user?.sub ||
    req.user?.user?.id ||
    null;

  if (fromUser) {
    return fromUser;
  }

  const decoded = decodeJwtPayload(req.headers?.authorization);
  return (
    decoded?.id ||
    decoded?._id ||
    decoded?.userId ||
    decoded?.user_id ||
    decoded?.claimantId ||
    decoded?.claimant_id ||
    decoded?.studentId ||
    decoded?.student_id ||
    decoded?.sub ||
    decoded?.user?.id ||
    null
  );
}

async function attachItemDetails(claims) {
  const list = Array.isArray(claims) ? claims : [];
  const itemIds = [...new Set(list.map((c) => c.item_id).filter(Boolean))];

  let itemsMap = {};
  if (itemIds.length > 0) {
    const { data: itemsData } = await supabase
      .from('items')
      .select('id, title, category, location, type')
      .in('id', itemIds);

    if (Array.isArray(itemsData)) {
      itemsMap = Object.fromEntries(itemsData.map((item) => [item.id, item]));
    }
  }

  return list.map((claim) => {
    const matchedItem = itemsMap[claim.item_id] || {};
    return {
      ...claim,
      item_title: matchedItem.title || null,
      title: matchedItem.title || null,
      item_category: matchedItem.category || null,
      item_location: matchedItem.location || null,
      item_type: matchedItem.type || null
    };
  });
}

async function createClaim(req, res) {
  try {
    const userId = extractUserId(req);
    const itemId = req.body.item_id || req.body.itemId;

    if (!userId) {
      return res.status(401).json({
        message: 'User session nahi mil saka. Dobara login kar ke try karein.',
        error: 'Unauthorized'
      });
    }

    if (!itemId) {
      return res.status(400).json({
        message: 'item_id zaroori hai.',
        error: 'Missing item_id'
      });
    }

    const { data: existingClaim, error: checkError } = await supabase
      .from('claims')
      .select('id, status')
      .eq('item_id', itemId)
      .eq('claimant_id', userId)
      .maybeSingle();

    if (
      checkError &&
      !String(checkError.message || '').toLowerCase().includes('does not exist')
    ) {
      return res.status(500).json({ message: checkError.message, error: checkError.message });
    }

    if (existingClaim) {
      return res.status(400).json({
        message: 'Aap is item ke liye pehle hi claim submit kar chuke hain.',
        error: 'Duplicate claim'
      });
    }

    let insertResult = await supabase
      .from('claims')
      .insert([
        {
          item_id: itemId,
          claimant_id: userId,
          user_id: userId,
          status: 'pending'
        }
      ])
      .select()
      .single();

    if (
      insertResult.error &&
      String(insertResult.error.message || '').toLowerCase().includes('does not exist')
    ) {
      insertResult = await supabase
        .from('claims')
        .insert([
          {
            item_id: itemId,
            claimant_id: userId,
            status: 'pending'
          }
        ])
        .select()
        .single();
    }

    if (insertResult.error) {
      return res
        .status(400)
        .json({ message: insertResult.error.message, error: insertResult.error.message });
    }

    return res.status(201).json(insertResult.data);
  } catch (err) {
    return res.status(500).json({ message: err.message, error: err.message });
  }
}

async function getMyClaims(req, res) {
  try {
    const userId = extractUserId(req);

    if (!userId) {
      return res.status(401).json({
        message: 'Claims dekhne ke liye login session zaroori hai.',
        error: 'Unauthorized'
      });
    }

    let claimsResult = await supabase
      .from('claims')
      .select('*')
      .eq('claimant_id', userId)
      .order('created_at', { ascending: false });

    if (
      claimsResult.error &&
      String(claimsResult.error.message || '').toLowerCase().includes('does not exist')
    ) {
      claimsResult = await supabase
        .from('claims')
        .select('*')
        .order('created_at', { ascending: false });
    }

    if (claimsResult.error) {
      return res
        .status(500)
        .json({ message: claimsResult.error.message, error: claimsResult.error.message });
    }

    const formatted = await attachItemDetails(claimsResult.data || []);
    return res.status(200).json(formatted);
  } catch (err) {
    return res.status(500).json({ message: err.message, error: err.message });
  }
}

async function getAllClaims(req, res) {
  try {
    const { data, error } = await supabase
      .from('claims')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ message: error.message, error: error.message });
    }

    const formatted = await attachItemDetails(data || []);
    return res.status(200).json(formatted);
  } catch (err) {
    return res.status(500).json({ message: err.message, error: err.message });
  }
}

async function updateClaimStatus(req, res) {
  try {
    const claimId = req.params.id;
    const nextStatus = String(req.body.status || '').toLowerCase().trim();

    if (!claimId) {
      return res.status(400).json({ message: 'Claim ID zaroori hai.', error: 'Missing claim id' });
    }

    if (!['approved', 'rejected', 'pending'].includes(nextStatus)) {
      return res.status(400).json({
        message: 'Status sirf approved, rejected, ya pending ho sakta hai.',
        error: 'Invalid status'
      });
    }

    const { data, error } = await supabase
      .from('claims')
      .update({ status: nextStatus })
      .eq('id', claimId)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ message: error.message, error: error.message });
    }

    if (!data) {
      return res.status(404).json({ message: 'Claim nahi mila.', error: 'Claim not found' });
    }

    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ message: err.message, error: err.message });
  }
}

module.exports = {
  createClaim,
  getMyClaims,
  getAllClaims,
  updateClaimStatus
};