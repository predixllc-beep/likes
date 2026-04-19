import { supabase } from '../supabase';
import { v4 as uuidv4 } from 'uuid';

export async function uploadMedia(file: File): Promise<string> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${uuidv4()}.${fileExt}`;
  
  const { data, error } = await supabase
    .storage
    .from('media') // Make sure 'media' bucket exists in your Supabase project and is public
    .upload(fileName, file);
    
  if (error) {
    console.error('Error uploading file:', error.message);
    throw error;
  }
  
  const { data: publicUrlData } = supabase.storage.from('media').getPublicUrl(fileName);
  return publicUrlData.publicUrl;
}

export async function createPost(postData: any): Promise<any> {
  const newPost = {
    ...postData,
    uid: postData.uid || 'me', 
    created_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('posts')
    .insert([newPost])
    .select()
    .single();

  if (error) {
    console.error('Error creating post:', error.message);
    throw error;
  }
  
  return data;
}

export async function getPosts(): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
       console.error('Error fetching posts:', error.message);
       return [];
    }
    
    return data || [];
  } catch(e) {
    console.error(e);
    return [];
  }
}
