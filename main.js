document.getElementById("submit_button").addEventListener("click", submit_files);

let input_files = document.getElementById("input_files");
let password = document.getElementsByName("password");

function submit_files()
{
    const files = input_files.files;
    if (files.length === 0)
    {
        console.log("No files submitted");
        return;
    }

    for (const file of files)
    {
        console.log(file.name);
    }

}