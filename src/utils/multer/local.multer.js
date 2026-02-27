import multer from "multer";
import { nanoid } from "nanoid";
import path from 'path'
import fs from 'fs'
export const fileValidations={
    Image :['jpg', 'jpeg', 'png', 'gif'],
    Document : ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx']
}
export const uploadLocalFile = (customPath='general',extensions = fileValidations.Image) => {
  const basePath =  `uploads/${customPath}`
  const fullPath = path.resolve(`./src/${basePath}`)

  if(!fs.existsSync(fullPath)){
    fs.mkdirSync(fullPath, { recursive: true });
  }
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, fullPath); 
    },
    filename: (req, file, cb) => {
      
      const fileName = `${nanoid()}__${file.originalname}`;
      file.finalPath = basePath+"/"+fileName
      console.log({ file, fileName });
      cb(null, fileName);
    },
  });

  const fileFilter = (req, file, cb) => {
    const fileExtension = file.originalname.split('.').pop().toLowerCase();
    if (extensions.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb("Invalid Format!!", false);
    }
  };

  return multer({ storage, fileFilter });
};