"use client";
import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

// process.env පාවිච්චි කරද්දී build errors නොවෙන්න "!" ලකුණ දානවා
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function Home() {
  const [files, setFiles] = useState<any[]>([]);

  const fetchFiles = async () => {
    const { data, error } = await supabase
      .from('files')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) console.error("Error fetching files:", error);
    if (data) setFiles(data);
  };

  useEffect(() => { fetchFiles(); }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileName = `${Date.now()}_${file.name}`;
    const { data: storageData, error: storageError } = await supabase.storage
      .from('my-files')
      .upload(fileName, file);

    if (storageError) return alert("Upload Error: " + storageError.message);

    const { data: publicUrl } = supabase.storage.from('my-files').getPublicUrl(fileName);
    
    const { error: dbError } = await supabase.from('files').insert([
      { name: file.name, url: publicUrl.publicUrl, size: (file.size / 1024).toFixed(2) + " KB" }
    ]);

    if (dbError) alert("Database Error: " + dbError.message);

    fetchFiles();
    alert("සාර්ථකව upload වුණා!");
  };

  return (
    <main className="p-10 max-w-4xl mx-auto min-h-screen">
      {/* UI එක කලින් වගේමයි */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border mb-10 text-center">
        <h1 className="text-3xl font-bold mb-6">Personal Cloud Drive</h1>
        <input type="file" onChange={handleUpload} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
      </div>

      <div className="grid gap-4">
        {files.map((file) => (
          <div key={file.id} className="flex justify-between items-center p-4 bg-white rounded-lg border shadow-sm">
            <div>
              <p className="font-medium">{file.name}</p>
              <p className="text-xs text-gray-400">{file.size}</p>
            </div>
            <a href={file.url} target="_blank" className="text-blue-500 font-bold">Open</a>
          </div>
        ))}
      </div>
    </main>
  );
}