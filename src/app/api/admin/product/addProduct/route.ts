// // import { NextResponse } from "next/server";
// // import dbConnect from "../../../../lib/dbconnect";
// // import productSchema from "@/app/model/productSchema";
// // import { cookies } from "next/headers";
// // import { getUserDate } from "@/helper/getUserData"; // Ensure correct import

// // function generateSlug(text: string) {
// //   return text
// //     .toLowerCase()
// //     .trim()
// //     .replace(/[\s\W-]+/g, "-")
// //     .replace(/^-+|-+$/g, "");
// // }

// // export async function POST(req: Request) {
// //   const cookieStore = await cookies();
// //   const token = cookieStore.get("token")?.value;

// //   if (!token) {
// //     return NextResponse.json(
// //       { success: false, error: "No token provided" },
// //       { status: 401 }
// //     );
// //   }

// //   await dbConnect();

// //   const decoded = await getUserDate(token);
// //   if (!decoded) {
// //     return NextResponse.json(
// //       { success: false, error: "Unauthorized" },
// //       { status: 401 }
// //     );
// //   }

// //   const body = await req.json();
// //   const {
// //     name,
// //     description,
// //     tags,
// //      gender,
// //     category,
// //     isActive = true,
// //     isFeatured = false,
// //     variants,
   
// //   } = body;

// //   // --- Basic validations ---
// //   if (!name || typeof name !== "string") {
// //     return NextResponse.json(
// //       { success: false, error: "Name is required and must be a string" },
// //       { status: 400 }
// //     );
// //   }

// //   if (!Array.isArray(variants) || variants.length === 0) {
// //     return NextResponse.json(
// //       { success: false, error: "At least one variant is required" },
// //       { status: 400 }
// //     );
// //   }

// //   if (!["male", "female", "unisex"].includes(gender)) {
// //     return NextResponse.json(
// //       { success: false, error: "Gender must be male, female or unisex" },
// //       { status: 400 }
// //     );
// //   }

// //   for (const [index, variant] of variants.entries()) {
// //     const priceNum = Number(variant.price);
// //     if (isNaN(priceNum) || priceNum <= 0) {
// //       return NextResponse.json(
// //         {
// //           success: false,
// //           error: `Variant at index ${index} must have a valid positive price`,
// //         },
// //         { status: 400 }
// //       );
// //     }

// //     if (!variant.color || typeof variant.color !== "string") {
// //       return NextResponse.json(
// //         {
// //           success: false,
// //           error: `Variant at index ${index} must have a valid color`,
// //         },
// //         { status: 400 }
// //       );
// //     }

// //     if (!Array.isArray(variant.sizes) || variant.sizes.length === 0) {
// //       return NextResponse.json(
// //         {
// //           success: false,
// //           error: `Variant at index ${index} must include at least one size`,
// //         },
// //         { status: 400 }
// //       );
// //     }

// //     for (const [i, sizeObj] of variant.sizes.entries()) {
// //       if (
// //         !sizeObj.size ||
// //         typeof sizeObj.size !== "string" ||
// //         sizeObj.size.trim() === ""
// //       ) {
// //         return NextResponse.json(
// //           {
// //             success: false,
// //             error: `Variant ${index} - Size ${i} is missing a valid size name`,
// //           },
// //           { status: 400 }
// //         );
// //       }

// //       if (
// //         sizeObj.stock == null ||
// //         isNaN(Number(sizeObj.stock)) ||
// //         Number(sizeObj.stock) < 0
// //       ) {
// //         return NextResponse.json(
// //           {
// //             success: false,
// //             error: `Variant ${index} - Size ${i} must have stock >= 0`,
// //           },
// //           { status: 400 }
// //         );
// //       }
// //     }
// //   }

// //   if (!image || typeof image !== "string" || image.trim() === "") {
// //     return NextResponse.json(
// //       { success: false, error: "Valid image URL is required" },
// //       { status: 400 }
// //     );
// //   }

// //   try {
// //     new URL(image);
// //   } catch {
// //     return NextResponse.json(
// //       { success: false, error: "Image must be a valid URL" },
// //       { status: 400 }
// //     );
// //   }

// //   // Calculate root price (lowest variant price)
// //   const variantPrices = variants.map((v) => Number(v.price));
// //   const rootPrice = variantPrices.length > 0 ? Math.min(...variantPrices) : 0;


// //   // Calculate total stock across all variants and sizes
// //   const totalStock = variants.reduce((total, variant) => {
// //     return (
// //       total +
// //       (Array.isArray(variant.sizes)
// //         ? variant.sizes.reduce(
// //             (sum: number, sz: { stock: number | string }) =>
// //               sum + (Number(sz.stock) || 0),
// //             0
// //           )
// //         : 0)
// //     );
// //   }, 0);

// //   const slug = generateSlug(name);

// //   try {
// //     const product = new Product({
// //       name,
// //       description,
// //       price: rootPrice,
// //       tags: Array.isArray(tags) ? tags : [],
// //       variants,
// //       countInStock: totalStock,
// //       category,
// //       isActive,
// //       isFeatured,
// //       gender,
     
// //       slug,
// //       createdAt: new Date(),
// //       updatedAt: new Date(),
// //     });

// //     await product.save();

// //     return NextResponse.json({ success: true, product });
// //   } catch (error) {
// //     console.error("Product save error:", error, "Input:");
// //     return NextResponse.json(
// //       { success: false, error: "Error saving product" },
// //       { status: 500 }
// //     );
// //   }
// // }








// "use client";
// import { useState,useEffect,useRef } from "react";
// import { WithContext as ReactTags, Tag } from "react-tag-input";
// import { toast } from 'react-toastify';
// import 'react-toastify/dist/ReactToastify.css';

// const colorOptions = [
//   { label: "Black", value: "Black" },
//   { label: "White", value: "White" },
//   { label: "Red", value: "Red" },
//   { label: "Blue", value: "Blue" },
//   { label: "Green", value: "Green" },
//   { label: "Grey", value: "Grey" },
//   { label: "Yellow", value: "Yellow" },
//   { label: "Purple", value: "Purple" },
// ];

// const sizeOptions = ["XS", "S", "M", "L", "XL"];

// const genderOption = ["men", "women", "unisex"];
// const categoryOptions = ["men", "women"];

// const keyCodes = {
//   comma: 188,
//   enter: 13,
// };
// const delimiters = [keyCodes.comma, keyCodes.enter];

// interface SizeStock {
//   size: string;
//   stock: number;
// }

// interface Variant {
//   color: string;
//   price: number;
//   totalStock: number;
//   sizes: SizeStock[];
//   images: File[];
// }

// interface Product {
//   name: string;
//   description: string;
//   gender: string;
//   category: string;
//   tags: string[];
//   variants: Variant[];
//    isActive: boolean;    
//   isFeatured: boolean;
// }

// export default function CreateProductPage() {
//   const [name, setName] = useState<string>("");
//   const [description, setDescription] = useState<string>("");
//   const [gender, setGender] = useState<string>("");
//   const [category, setCategory] = useState<string>("");
//   const fileInputRef = useRef<HTMLInputElement>(null);
//   const [tags, setTags] = useState<Tag[]>([]);

//   const [variants, setVariants] = useState<Variant[]>([]);
//   const [isActive,setIsActive]=useState<boolean>(true)
//   const [isFeatured, setIsFeatured] = useState<boolean>(false);
//   const [currentVariant, setCurrentVariant] = useState<Variant>({
//     color: "",
//     price: 0,
//     totalStock: 0,
//     sizes: [],
//     images: [],
//   });
// //   const [addedSizes, setAddedSizes] = useState<string[]>([]);
// // const [sizeStockError, setSizeStockError] = useState("");
// const [totalStockError, setTotalStockError] = useState("");
// const [tempSizeStocks, setTempSizeStocks] = useState<{ [key: string]: string }>({});

  
//   const [addedSizes, setAddedSizes] = useState<string[]>([]);
//   const [sizeStockError, setSizeStockError] = useState<string>("");



//   const handleAddition = (tag: Tag) => {
//     setTags([...tags, tag]);
//   };


//   const resetForm = () => {
//   setName("");
//   setDescription("");
//   setGender("");
//   setCategory("");
//   setTags([]);
//   setVariants([]);
//   setCurrentVariant({
//     color: "",
//     price: 0,
//     totalStock: 0,
//     sizes: [],
//     images: [],
//   });
//   setAddedSizes([]);
//   setIsActive(true);
//   setIsFeatured(false);

//   // Reset file input
//   if (fileInputRef.current) {
//     fileInputRef.current.value = "";
//   }
// };

// useEffect(() => {
//   const totalAllocated = currentVariant.sizes.reduce(
//     (acc, sizeObj) => acc + sizeObj.stock,
//     0
//   );

//   if (
//     currentVariant.totalStock > 0 &&
//     totalAllocated > currentVariant.totalStock
//   ) {
//     setSizeStockError(
//       `Allocated stock (${totalAllocated}) exceeds total stock (${currentVariant.totalStock})`
//     );
//   } else {
//     setSizeStockError('');
//   }
// }, [
//   currentVariant.totalStock,
//   JSON.stringify(currentVariant.sizes), // ✅ ensures deep changes are detected
// ]);



//   const handleDelete = (i: number) => {
//     setTags((prev) => prev.filter((_, index) => index !== i));
//   };

//   const handleDrag = (tag: Tag, currPos: number, newPos: number) => {
//     const newTags = [...tags];
//     newTags.splice(currPos, 1);
//     newTags.splice(newPos, 0, tag);
//     setTags(newTags);
//   };

//  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
//   const files = e.target.files ? Array.from(e.target.files) : [];
//   setCurrentVariant((prev) => ({
//     ...prev,
//     images: [...prev.images, ...files], // append images
//   }));
// };
// const removeImageFromCurrentVariant = (index: number) => {
//   setCurrentVariant((prev) => ({
//     ...prev,
//     images: prev.images.filter((_, i) => i !== index),
//   }));
// };
// const handleAddSizeStock = (size: string, stock: number) => {
//   const totalStock = currentVariant.totalStock;
//   const currentSizeTotal = currentVariant.sizes.reduce((sum, s) => sum + s.stock, 0);

//   if (stock < 0) {
//     setSizeStockError('Size stock cannot be negative.');
//     return;
//   }

//   if (currentSizeTotal + stock > totalStock) {
//     setSizeStockError('Total size stock exceeds total stock.');
//     return;
//   }

//   // Prevent duplicate size insertions
//   if (addedSizes.includes(size)) {
//     return;
//   }

//   const updatedSizes = [...currentVariant.sizes, { size, stock }];
//   setCurrentVariant({
//     ...currentVariant,
//     sizes: updatedSizes,
//   });

//   setAddedSizes([...addedSizes, size]);
//   setSizeStockError('');
// };



// const handleTotalStockChange = (value: number) => {
//   const totalSizeStock = currentVariant.sizes.reduce((sum, s) => sum + s.stock, 0);

//   let error = '';
//   if (value <= 0) {
//     error = 'Enter a positive total stock greater than 0';
//   } else if (value < totalSizeStock) {
//     error = `Total stock (${value}) cannot be less than the sum of size stocks (${totalSizeStock})`;
//   }

//   setCurrentVariant({
//     ...currentVariant,
//     totalStock: value,
//   });
//   setTotalStockError(error);
// };

// const resetSizeStocks = () => {
//   setCurrentVariant((prev) => ({
//     ...prev,
//     sizes: [], // reset sizes in the variant
//   }));
//   setAddedSizes([]); // reset UI-side tracking of sizes
//   setSizeStockError(""); // clear stock validation error
//   setTotalStockError(""); // clear total stock validation error
//    setTempSizeStocks({}); 
// };


//  const totalAssignedStock = currentVariant.sizes.reduce((sum, s) => sum + s.stock, 0);
//   const remainingStock = Math.max(0, currentVariant.totalStock - totalAssignedStock);

//   const handleAddVariant = () => {
//    const isColored= variants.some((variant)=>
//   variant.color.toLowerCase() === currentVariant.color.toLowerCase()
//    )

//    if(isColored){
//         toast.error(`Variant with color "${currentVariant.color}" is already added.`);
//     return;
//    }

//     if (
//     !currentVariant.color ||
//     currentVariant.sizes.length === 0 ||
//     currentVariant.images.length === 0 ||
//     currentVariant.price <= 0 ||
//     currentVariant.totalStock <= 0
//   ) {
//     toast.error("All fields must be filled properly. Price and stock must be > 0.");
//     return;
//   }
// setVariants([...variants, currentVariant]);

// setCurrentVariant({ color: "", price: 0, totalStock: 0, sizes: [], images: [] });
// setAddedSizes([]);

// if (fileInputRef.current) {
//   fileInputRef.current.value = "";
// }
//   };
// useEffect(() => {
//   const usedStock = currentVariant.sizes.reduce((sum, s) => sum + s.stock, 0);
//   const remaining = currentVariant.totalStock - usedStock;
//   if (remaining > 0) {
//     setSizeStockError(""); // remove error if space is available
//   }
// }, [currentVariant.totalStock]);
// const handleDeleteVariant = (index: number) => {
//   const updated = [...variants];
//   updated.splice(index, 1);
//   setVariants(updated);
// };


// const [descriptionError,setDescriptionError]=useState("")





//   const handleSubmit = async (e: React.FormEvent) => {
//   e.preventDefault();
 

//   // Validation checks
//   if (!name.trim()) {
//     toast.error("Product name is required.");
//     return;
//   }

//   if (description.trim().length < 10) {
//     toast.error("Description must be at least 10 characters.");
//     return;
//   }

//   if (!category.trim()) {
//     toast.error("Category is required.");
//     return;
//   }

//   if (!gender.trim()) {
//     toast.error("Gender is required.");
//     return;
//   }

//   if (tags.length === 0) {
//     toast.error("At least one tag is required.");
//     return;
//   }

//   if (variants.length === 0) {
//     toast.error("At least one variant is required.");
//     return;
//   }

//   for (let i = 0; i < variants.length; i++) {
//     const variant = variants[i];
//     if (!variant.color) {
//       toast.error(`Color is required for variant ${i + 1}`);
//       return;
//     }

//     if (!variant.price || variant.price <= 0) {
//       toast.error(`Price must be greater than 0 for variant ${i + 1}`);
//       return;
//     }

//     if (!variant.totalStock || variant.totalStock <= 0) {
//       toast.error(`Total stock must be greater than 0 for variant ${i + 1}`);
//       return;
//     }

//     if (!variant.sizes || variant.sizes.length === 0) {
//       toast.error(`At least one size must be added for variant ${i + 1}`);
//       return;
//     }

//     const totalAllocated = variant.sizes.reduce(
//       (acc, sizeObj) => acc + sizeObj.stock,
//       0
//     );

//     if (totalAllocated > variant.totalStock) {
//       toast.error(
//         `Total allocated size stock (${totalAllocated}) exceeds total stock (${variant.totalStock}) in variant ${i + 1}`
//       );
//       return;
//     }

//     if (!variant.images || variant.images.length === 0) {
//       toast.error(`At least one image must be uploaded for variant ${i + 1}`);
//       return;
//     }
//   }
//  const formData = new FormData();
//   formData.append("name", name);
//   formData.append("description", description);
//   formData.append("category", category);
//   formData.append("gender", gender);
//   formData.append("isActive", String(isActive));
//   formData.append("isFeatured", String(isFeatured));
//   formData.append("tags", JSON.stringify(tags.map((tag) => tag.text)));

//   variants.forEach((variant, index) => {
//     formData.append(`variants[${index}][color]`, variant.color);
//     formData.append(`variants[${index}][price]`, variant.price.toString());
//     formData.append(`variants[${index}][totalStock]`, variant.totalStock.toString());
//     formData.append(`variants[${index}][sizes]`, JSON.stringify(variant.sizes));

//   variant.images.forEach((imageFile) => {
//       formData.append(`variantImages-${index}`, imageFile);
//     });
//   });

 
// console.log("📦 Final submission payload:");
// for (const pair of formData.entries()) {
//   console.log(pair[0], pair[1]);
// }


//   try {
//     const res = await fetch("/api/admin/product/addp", {
//       method: "POST",
//       body: formData,
//     });

//     const result = await res.json();

//     if (res.ok) {
//        toast.success("Product created successfully ✅");
//       console.log("✅ Product created:", result);
//       resetForm(); 
//     } else {
//        toast.error("Something went wrong while saving product.");
//       console.error("❌ Error:", result.message);
//     }
//   } catch (err:any) {
//       toast.error("Something went wrong while saving product.");
//   console.error(err);
//     console.error("❌ Submission failed:", err);
//   }
// };

//   return (
//     <div className="max-w-screen-lg mx-auto mt-6 p-6 bg-white rounded-2xl shadow-lg overflow-y-auto max-h-[90vh]">
//   <h1 className="text-3xl font-bold mb-6 text-gray-800">Create Product</h1>

//   <form onSubmit={handleSubmit} className="space-y-6 text-sm">
//     <div className="grid md:grid-cols-2 gap-4">
//       <div className="space-y-2">
//         <label className="block font-semibold">Product Name</label>
//         <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-gray-300 p-2 rounded" required />
//       </div>

//       <div className="space-y-2">
//         <label className="block font-semibold">Gender</label>
//         <select value={gender} onChange={(e) => setGender(e.target.value)} className="w-full border border-gray-300 p-2 rounded" required>
//           <option value="">Select Gender</option>
//           {genderOption.map((opt) => (
//             <option key={opt} value={opt}>{opt}</option>
//           ))}
//         </select>
//       </div>

//       <div className="space-y-2">
//         <label className="block font-semibold">Category</label>
//         <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border border-gray-300 p-2 rounded" required>
//           <option value="">Select Category</option>
//           {categoryOptions.map((opt) => (
//             <option key={opt} value={opt}>{opt}</option>
//           ))}
//         </select>
//       </div>

//       <div className="space-y-2 md:col-span-2">
//         <label className="block font-semibold">Description</label>
//         <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border border-gray-300 p-2 rounded" rows={3} required />
//           <p className="text-sm text-red-500">{descriptionError}</p>
//       </div>

//       <div className="space-y-2 md:col-span-2">
//         <label className="block font-semibold">Tags</label>
//         <div className="border border-gray-300 p-2 rounded bg-gray-50 min-h-[60px]">
//           <ReactTags
//             tags={tags}
//             handleDelete={handleDelete}
//             handleAddition={handleAddition}
//             handleDrag={handleDrag}
//             delimiters={delimiters}
//             inputFieldPosition="bottom"
//             autocomplete
//             classNames={{
//               tagInput: "my-2",
//               tag: "inline-block bg-black text-white px-2 py-1 rounded mr-2 mb-2",
//               remove: "ml-1 cursor-pointer text-red-300 hover:text-red-500 font-bold",
//               tagInputField: "w-full p-2 border border-gray-300 rounded",
//             }}
//           />
//         </div>
//       </div>
//     </div>

//     <hr className="border-t my-4" />
//     <h2 className="text-2xl font-semibold text-gray-700 mb-2">Add Variant</h2>

//     <div className="grid md:grid-cols-2 gap-4">
//     <div className="space-y-2">
//   <label className="block font-semibold">Color</label>
//   <input
//     type="text"
//     list="color-options"
//     value={currentVariant.color}
//     onChange={(e) => {
//       const selectedColor = e.target.value;

//       // Check if selected color is already used
//       const isColorUsed = variants.some(
//         (variant) => variant.color.toLowerCase() === selectedColor.toLowerCase()
//       );

//       if (isColorUsed) {
//         toast.error(`Color "${selectedColor}" is already added as a variant.`);
//          setCurrentVariant((prev) => ({ ...prev, color: "" }));
//         return; // Don't set it
//       }

//       // Otherwise set it
//       setCurrentVariant({ ...currentVariant, color: selectedColor });
//     }}
//     className="w-full border border-gray-300 p-2 rounded"
//   />
//   <datalist id="color-options">
//     {colorOptions.map((color) => (
//       <option key={color.value} value={color.value} />
//     ))}
//   </datalist>
// </div>


// <div className="space-y-2">
//   <label className="block font-semibold">Price</label>
//   <input
//     type="number"
//     value={currentVariant.price === 0 ? '' : currentVariant.price}
//     onChange={(e) => {
//       const value = parseFloat(e.target.value);
//       setCurrentVariant({ ...currentVariant, price: isNaN(value) ? 0 : value });
//     }}
//     className="w-full border border-gray-300 p-2 rounded"
//   />
//   {currentVariant.price <= 0 && (
//     <p className="text-sm text-red-500">Price must be greater than 0</p>
//   )}
// </div>


// <div className="space-y-2">
//   <label className="block font-semibold">Total Stock</label>
//   <input
//     type="number"
//     className={`w-full border p-2 rounded ${totalStockError ? 'border-red-500' : 'border-gray-300'}`}
//     value={currentVariant.totalStock === 0 ? '' : currentVariant.totalStock}
//     onChange={(e) => {
//       const value = parseInt(e.target.value);
//       if (!isNaN(value)) {
//         handleTotalStockChange(value);
//       } else {
//         handleTotalStockChange(0);
//       }
//     }}
//   />
//   {totalStockError && (
//     <p className="text-sm text-red-500">{totalStockError}</p>
//   )}
//   <p className="text-xs text-gray-500">
//     Remaining stock:{" "}
//     {Math.max(
//       0,
//       currentVariant.totalStock -
//         currentVariant.sizes.reduce((sum, s) => sum + s.stock, 0)
//     )}
//   </p>



//   {currentVariant.sizes.length > 0 && (
//     <button
//       onClick={resetSizeStocks}
//       className="text-xs text-blue-600 underline"
//     >
//       Reset Sizes
//     </button>
//   )}
// </div>

// <div className="space-y-2 md:col-span-2">
//   <label className="block font-semibold">Size Stock</label>
//   <div className="grid grid-cols-3 gap-2">
//     {sizeOptions.map((size) => (
//       <div key={size}>
//         <label className="text-xs font-medium">{size}</label>
//        <input
//   key={currentVariant.sizes.length + "-" + size}
//   type="number"
//   min={0}
//   disabled={
//     addedSizes.includes(size) || currentVariant.totalStock <= 0
//   }
//  value={
//   addedSizes.includes(size)
//     ? currentVariant.sizes.find((s) => s.size === size)?.stock ?? ''
//     : tempSizeStocks[size] ?? ''
// }

//   onChange={(e) => {
//     // 🔴 prevent input change if size already added
//     if (addedSizes.includes(size)) return;

//     const value = e.target.value;
//     setTempSizeStocks((prev) => ({
//       ...prev,
//       [size]: value,
//     }));
//   }}
//   onBlur={(e) => {
//     const value = e.target.value.trim();
//     if (value === '') return;

//     const stock = parseInt(value);
//     handleAddSizeStock(size, isNaN(stock) ? 0 : stock);
//   }}
//   placeholder="Stock"
//   className="w-full border p-2 rounded"
// />

//       </div>
//     ))}
//   </div>
//   {sizeStockError && (
//     <p className="text-red-600 text-xs mt-1">{sizeStockError}</p>
//   )}
// </div>



//       <div className="md:col-span-2 space-y-2">
//        <div className="space-y-2">
//   <label className="block font-semibold">Upload Images</label>

//   <div className="relative border border-dashed border-gray-400 p-4 rounded-lg bg-white text-center">
//     <input
//       type="file"
//       accept="image/*"
//       multiple
//       onChange={handleImageUpload}
//       ref={fileInputRef}
//       className="absolute inset-0 opacity-0 cursor-pointer"
//     />
//     <p className="text-sm text-gray-600">
//       Click or drag & drop to upload image(s)
//     </p>
//     <p className="text-xs text-gray-400">Only image files are allowed</p>
//   </div>
// </div>

//         <div className="flex flex-wrap gap-2 mt-2">
//           {currentVariant.images.map((file, idx) => (
//             <div key={idx} className="relative group w-20 h-20">
//               <img src={URL.createObjectURL(file)} alt={`variant-${idx}`} className="w-full h-full object-cover rounded border" />
//               <button type="button" onClick={() => removeImageFromCurrentVariant(idx)} className="absolute top-0 right-0 bg-red-600 text-white text-xs px-1 rounded opacity-0 group-hover:opacity-100 transition">✕</button>
//             </div>
//           ))}
//         </div>
//         {currentVariant.sizes.length > 0 && (
//   <div className="mt-2 text-sm">
//     <p className="font-semibold">Selected Sizes:</p>
//     <ul className="list-disc list-inside">
//       {currentVariant.sizes.map((s) => (
//         <li key={s.size}>
//           {s.size}: {s.stock} units
//         </li>
//       ))}
//     </ul>
//   </div>
// )}

//       </div>


//       <div className="md:col-span-2">
//         <button type="button" onClick={handleAddVariant} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition">
//           Add Variant
//         </button>
//       </div>
//     </div>

//     <div className="flex items-center gap-6 mt-4">
//       <label className="flex items-center gap-2 font-semibold">
//         <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="w-4 h-4" />
//         Active
//       </label>

//       <label className="flex items-center gap-2 font-semibold">
//         <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="w-4 h-4" />
//         Featured
//       </label>
//     </div>

//     {variants.length > 0 && (
//       <div className="mt-6 overflow-x-auto">
//         <h3 className="text-lg font-semibold mb-2 text-gray-700">Variants</h3>
//         <table className="w-full border border-gray-200 text-left text-sm table-auto">
//           <thead className="bg-gray-100">
//             <tr>
//               <th className="p-2 border">Color</th>
//               <th className="p-2 border">Price</th>
//               <th className="p-2 border">Total Stock</th>
//               <th className="p-2 border">Sizes</th>
//               <th className="p-2 border">Images</th>
//               <th className="p-2 border">Action</th>
//             </tr>
//           </thead>
//           <tbody>
//             {variants.map((variant, index) => (
//               <tr key={index} className="border">
//                 <td className="p-2 border">{variant.color}</td>
//                 <td className="p-2 border">{variant.price}</td>
//                 <td className="p-2 border">{variant.totalStock}</td>
//                 <td className="p-2 border">{variant.sizes.map((s) => `${s.size}: ${s.stock}`).join(", ")}</td>
//                 <td className="p-2 border">
//                   <div className="flex gap-1 flex-wrap">
//                     {variant.images.map((img, idx) => (
//                       <img key={idx} src={URL.createObjectURL(img)} alt={`variant-preview-${idx}`} className="w-10 h-10 object-cover rounded border" />
//                     ))}
//                   </div>
//                 </td>
//                 <td className="p-2 border text-center">
//                     {/* <button
//             className="px-2 py-1 text-sm bg-blue-500 text-white rounded"
//             onClick={() => handleEditVariant(index)}
//           >
//             Edit
//             </button> */}
//                   <button onClick={() => handleDeleteVariant(index)} className="text-red-500 hover:underline">Delete</button>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     )}

//     <div className="text-right">
//       <button type="submit" className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800 transition">
//         Add Product
//       </button>
//     </div>
//   </form>
// </div>

//   );
// }

export async function POST() {
  return Response.json({ message: "ok" });
}