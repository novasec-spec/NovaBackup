import { useEffect, useState } from "react";

import API from "../services/api";

export default function Dashboard() {

  const [files, setFiles] = useState([]);

  const [selectedFile, setSelectedFile] =
    useState(null);

  async function getFiles() {

    try {

      const res = await API.get(
        "/files/my-files"
      );

      setFiles(res.data.files);

    } catch (err) {
      console.log(err);
    }

  }

  async function uploadFile() {

    if(!selectedFile) return;

    const formData = new FormData();

    formData.append("file", selectedFile);

    try {

      await API.post(
        "/files/upload",
        formData
      );

      alert("Upload complete");

      getFiles();

    } catch (err) {
      console.log(err);
    }

  }

  useEffect(()=>{
    getFiles();
  },[]);

  return (

    <div className="min-h-screen bg-slate-950 text-white p-6">

      <h1 className="text-4xl font-bold mb-8">
        Kenya Cloud Dashboard
      </h1>

      <div className="bg-slate-900 p-6 rounded-2xl mb-8">

        <input
          type="file"
          onChange={(e)=>
            setSelectedFile(e.target.files[0])
          }
        />

        <button
          onClick={uploadFile}
          className="bg-green-600 px-6 py-2 rounded ml-4"
        >
          Upload
        </button>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {files.map((file)=>(
          <div
            key={file.id}
            className="bg-slate-900 p-4 rounded-2xl"
          >

            <h2 className="font-bold">
              {file.original_name}
            </h2>

            <p className="text-sm text-gray-400">
              {Math.round(file.size / 1024)} KB
            </p>

          </div>
        ))}

      </div>

    </div>

  );

}
