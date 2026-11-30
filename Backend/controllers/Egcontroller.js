
 const getController= (req,res)=>{
    res.send("Get route is woirking");
}

 const postController= (req,res)=>{
    res.send("Post route is woirking");
}

 const putController= (req,res)=>{
   res.send("Put route is woirking");
}

 const deleteController= (req,res)=>{
    res.send("Delete route is woirking");
}

module.exports={getController,postController,putController,deleteController}