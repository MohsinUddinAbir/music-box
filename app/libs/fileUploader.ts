import path from "path";
import { stat, mkdir, unlink, writeFile } from "fs/promises";

export const uploadFile = async (file: File, dir: string) => {
  const buffer = Buffer.from(await file.arrayBuffer());
  const filename = file.name.replaceAll(" ", "_").toLowerCase();
  console.log(filename);

  const parentUploadDir = `/uploads/${dir}`;
  const uploadDir = path.join(process.cwd(), "public", parentUploadDir);

  try {
    await stat(uploadDir);
  } catch (e: any) {
    if (e.code === "ENOENT") {
      await mkdir(uploadDir, { recursive: true });
    } else {
      console.error("Error while creating a directory\n", e);
      return { status: 500, fileUrl: "", message: "Upload failed!" };
    }
  }

  try {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const newName = `${unique}-${filename}`;
    await writeFile(`${uploadDir}/${newName}`, buffer);
    const fileUrl = `${parentUploadDir}/${newName}`;
    return { status: 200, fileUrl, message: "Upload success!" };
  } catch (error) {
    console.error("Error uploading a file\n", error);
    return { status: 500, fileUrl: "", message: "Upload failed!" };
  }
};

export const deleteFile = async (fileurl: string) => {
  try {
    const fileDir = path.join(process.cwd(), "public", fileurl);
    await unlink(fileDir);
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};
