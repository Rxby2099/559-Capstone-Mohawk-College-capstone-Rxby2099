import './profile-pic-form.css'

import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import supabase from '@/lib/supabase-frontend'

export const PROFILE_PICS = [
    'trunks',
    'gokussj3',
    'piccolo',
    'vegito',
    'supervegito',
    'nameku',
    'frieza',
    'kidbuu',
    'cell',
    'gohanssj2',
    'gohanbeast',
    'majinvegeta',
    'gogeta4',
    'gogetablue',
    'vegetaevo',
    'gokublackrose',
    'zamasu',
];