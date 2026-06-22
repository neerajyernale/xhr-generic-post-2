const cl = console.log;
const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('Body');
const userId = document.getElementById('userId');
const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('UpdateBtn');
const postContainer = document.getElementById('postContainer');
const form = document.getElementById('postForm');
const spinner = document.getElementById('spinner');

let postArr=[];

function snackbar(msg,icon){
    Swal.fire({
        title:msg,
        icon:icon,
        timer:3000
    })
}
let BaseURL = "https://jsonplaceholder.typicode.com";
let post_Url = `${BaseURL}/posts`;

function makeApiCall(methodNAme,api_url,body=null,successCb,errorCb){
    spinner.classList.remove('d-none');
 body = body ? JSON.stringify(body):null

let xhr = new XMLHttpRequest();
xhr.open(methodNAme,api_url);
xhr.send(body);
xhr.onload = function (){
    if(xhr.status>=200 && xhr.status<=299){
        let res = JSON.parse(xhr.response);
        if(methodNAme === 'GET'){
            successCb(res);
        }else if(methodNAme === 'POST'){
            let obj = {...JSON.parse(body),id:res.id};
            successCb(obj);
        }else if(methodNAme === 'PATCH' || methodNAme === 'PUT'){
            successCb(JSON.parse(body));
        }else{
            successCb();
        }
       
    } else{
            errorCb(xhr);
        }
    spinner.classList.add('d-none');

}
xhr.onerror = function (){
    cl("something went wrong");

}

}

function createCard(arr){
    let result = '';
    arr.forEach(post=>{
        result+=`
        <div class='col-md-4 mt-4' id="${post.id}">
        <div class="card h-100 mt-3">
        <div class='card-header'>
        <h1>${post.title}</h1>
        </div>
        <div class='card-body'>
        <p>${post.body}</p>
        <h2>${post.userId}</h2>
        </div>
        <div class='card-footer d-flex justify-content-between'>
        <button class=' btn btn-outline-primary btn-sm' onClick="onEdit(this)">Edit</button>
        <button class=' btn btn-outline-danger btn-sm' onClick="onRemove(this)">Remove</button>

        </div>
        </div>
        
        </div>`
    });
    postContainer.innerHTML=result;
}
makeApiCall('GET',post_Url,null,createCard,snackbar);


function onCreate(eve){
    eve.preventDefault();

    let newObj = {
        title:titleControl.value,
        body:bodyControl.value,
        userId:userId.value,
    }
    makeApiCall('POST',post_Url,newObj,CreateOnUI,snackbar)
}
function CreateOnUI(res){
    let div = document.createElement('div');
    div.className = 'col-md-4';
    div.id = res.id;
    div.innerHTML= `<div class="card h-100 mt-3">
        <div class='card-header'>
        <h1>${res.title}</h1>
        </div>
        <div class='card-body'>
        <p>${res.body}</p>
        <h2>${res.userId}</h2>
        </div>
        <div class='card-footer d-flex justify-content-between'>
        <button class=' btn btn-outline-primary btn-sm' onClick="onEdit(this)">Edit</button>
        <button class=' btn btn-outline-danger btn-sm' onClick="onRemove(this)">Remove</button>

        </div>
        </div>`
        postContainer.prepend(div);
        form.reset();
        snackbar("Product Added Successfully", "success");
}
form.addEventListener('submit',onCreate);


function onRemove(ele){
    let removeId = ele.closest('.col-md-4').id;
    Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to undo this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
       if (result.isConfirmed) {
            localStorage.setItem('removeId', removeId);
            let removeUrl = `${BaseURL}/posts/${removeId}`;
            makeApiCall('DELETE', removeUrl, null, onRemoveFormUi, snackbar);
        }
    });
}
function onRemoveFormUi(){
    let remove_id = localStorage.getItem('removeId');
    document.getElementById(remove_id).remove();
     Swal.fire({
        title: 'Deleted!',
        text: 'Product has been deleted successfully.',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
    });
}

function onEdit(ele){
    let editId = ele.closest('.col-md-4').id;
    localStorage.setItem('editId',editId);
    let editUrl = `${BaseURL}/posts/${editId}`;
    makeApiCall('GET',editUrl,null,editOnUi,snackbar);
}
function editOnUi(editObj){
    titleControl.value = editObj.title;
    bodyControl.value = editObj.body;
    userId.value = editObj.userId;

    addBtn.classList.add('d-none');
    updateBtn.classList.remove('d-none');
    form.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

}


function onUpdate(){
    let updateId = localStorage.getItem('editId');
    let updateObj = {
         title:titleControl.value,
        body:bodyControl.value,
        userId:userId.value,
        id:updateId

    }
    let updateUrl = `${BaseURL}/posts/${updateId}`;
    makeApiCall('PATCH',updateUrl,updateObj,updateOnUi,snackbar)
}

function updateOnUi(updateObj){
    let card = document.getElementById(updateObj.id);
    card.querySelector('.card-header h1').innerHTML=updateObj.title;
    card.querySelector('.card-body p').innerHTML=updateObj.body;
    card.querySelector('.card-body h2').innerHTML=updateObj.userId;

    addBtn.classList.remove('d-none');
    updateBtn.classList.add('d-none');
    form.reset();
    snackbar("Product Updated Successfully", "success");
     card.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    
}
updateBtn.addEventListener('click',onUpdate);
   