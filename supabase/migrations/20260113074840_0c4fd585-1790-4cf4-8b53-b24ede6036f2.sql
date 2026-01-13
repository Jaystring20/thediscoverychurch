-- ============================================
-- Secure user_roles table - Prevent privilege escalation
-- ============================================

-- Add explicit policies for INSERT, UPDATE, DELETE operations
-- Only admins should be able to manage user roles

-- 1. Allow admins to view all user roles (for admin dashboard)
CREATE POLICY "Admins can view all roles" 
ON user_roles 
FOR SELECT 
TO authenticated
USING (has_role(auth.uid(), 'admin'));

-- 2. Only admins can assign roles to users
CREATE POLICY "Only admins can assign roles" 
ON user_roles 
FOR INSERT 
TO authenticated
WITH CHECK (has_role(auth.uid(), 'admin'));

-- 3. Only admins can modify existing role assignments
CREATE POLICY "Only admins can modify roles" 
ON user_roles 
FOR UPDATE 
TO authenticated
USING (has_role(auth.uid(), 'admin'))
WITH CHECK (has_role(auth.uid(), 'admin'));

-- 4. Only admins can remove role assignments
CREATE POLICY "Only admins can remove roles" 
ON user_roles 
FOR DELETE 
TO authenticated
USING (has_role(auth.uid(), 'admin'));