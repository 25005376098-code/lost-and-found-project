const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { supabase } = require('../config/db');

const signToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const adminExists = async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .eq('role', 'admin')
      .limit(1);

    if (error) {
      return res.status(500).json({ exists: true, message: 'Admin status check nahi ho saka.' });
    }

    return res.status(200).json({ exists: Array.isArray(data) && data.length > 0 });
  } catch (err) {
    next(err);
  }
};

const register = async (req, res, next) => {
  try {
    const fullName = req.body.fullName || req.body.full_name;
    const studentId = req.body.studentId || req.body.student_id;
    const { email, department, password, role } = req.body;

    const requestedRole = role === 'admin' ? 'admin' : 'student';

    if (!fullName || !email || !password) {
      return res.status(400).json({ message: 'Naam, email aur password zaroori hain.' });
    }

    const cleanStudentId = requestedRole === 'student' ? String(studentId || '').trim() : null;
    const cleanDepartment = requestedRole === 'student' ? String(department || '').trim() : null;

    if (requestedRole === 'student') {
      if (!cleanStudentId) {
        return res.status(400).json({ message: 'Student ID is required.' });
      }
      if (!cleanDepartment) {
        return res.status(400).json({ message: 'Department is required.' });
      }
    }

    if (requestedRole === 'admin') {
      const { data: existingAdmin, error: adminErr } = await supabase
        .from('users')
        .select('id')
        .eq('role', 'admin')
        .limit(1);

      if (adminErr) {
        return res.status(500).json({ message: 'Admin restriction check nahi ho saka.' });
      }

      if (Array.isArray(existingAdmin) && existingAdmin.length > 0) {
        return res.status(403).json({
          message: 'Admin account pehle se bana hua hai. Dubara admin register nahi ho sakta.'
        });
      }
    }

    const cleanEmail = email.trim().toLowerCase();

    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (existingUser) {
      return res.status(409).json({ message: 'Yeh email pehle se registered hai.' });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const { data: newUser, error } = await supabase
      .from('users')
      .insert([
        {
          full_name: fullName.trim(),
          student_id: cleanStudentId,
          email: cleanEmail,
          department: cleanDepartment,
          password_hash,
          role: requestedRole,
        },
      ])
      .select('id, full_name, student_id, email, department, role, created_at')
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(403).json({
          message: 'Admin account pehle se bana hua hai ya email already registered hai.'
        });
      }
      return res.status(400).json({ message: error.message });
    }

    const token = signToken(newUser);
    return res.status(201).json({
      message: 'Registration kamyab rahi.',
      token,
      user: newUser,
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email aur password zaroori hain.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    const { data: user, error } = await supabase
      .from('users')
      .select('id, full_name, student_id, email, department, password_hash, role, created_at')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (error || !user) {
      return res.status(401).json({ message: 'Galat email ya password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Galat email ya password.' });
    }

    const token = signToken(user);
    const { password_hash, ...safeUser } = user;

    return res.status(200).json({
      message: 'Login kamyab raha.',
      token,
      user: safeUser,
    });
  } catch (err) {
    next(err);
  }
};

const me = async (req, res, next) => {
  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('id, full_name, student_id, email, department, role, created_at')
      .eq('id', req.user.id)
      .single();

    if (error || !user) {
      return res.status(404).json({ message: 'User nahi mila.' });
    }

    return res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, me, adminExists };