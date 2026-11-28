import { loadHeaderFooter, alertMessage } from "./utils.mjs";
import ExternalServices from "./ExternalServices.mjs";

const AVATAR_SIZE = 128; // final picture is 128 x 128 pixels
const MAX_FILE_BYTES = 5 * 1024 * 1024; // refuse original files over 5 MB

// load a picture file into an <img> so we can draw it on a canvas
function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("That file could not be read as a picture."));
    };
    img.src = url;
  });
}

// crop the middle square of the picture, shrink it, return it as a small data URL
async function shrinkImage(file) {
  const img = await loadImage(file);
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = (img.naturalWidth - side) / 2;
  const sy = (img.naturalHeight - side) / 2;

  const canvas = document.createElement("canvas");
  canvas.width = AVATAR_SIZE;
  canvas.height = AVATAR_SIZE;

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff"; // so transparent pictures don't turn black
  ctx.fillRect(0, 0, AVATAR_SIZE, AVATAR_SIZE);
  ctx.drawImage(img, sx, sy, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);

  return canvas.toDataURL("image/jpeg", 0.8);
}

// remove any picture that was chosen before
function clearAvatar() {
  document.querySelector("#avatar").value = "";
  const preview = document.querySelector("#avatar-preview");
  preview.hidden = true;
  preview.removeAttribute("src");
}

// runs when the user picks (or un-picks) a picture
async function handleAvatarChange(event) {
  const file = event.target.files[0];
  clearAvatar();

  if (!file) {
    return;
  }

  if (!file.type.startsWith("image/")) {
    alertMessage("Please choose an image file (JPG, PNG, or similar).", false);
    event.target.value = "";
    return;
  }

  if (file.size > MAX_FILE_BYTES) {
    alertMessage("That picture is too large. Please choose one under 5 MB.", false);
    event.target.value = "";
    return;
  }

  try {
    const dataUrl = await shrinkImage(file);
    document.querySelector("#avatar").value = dataUrl;

    const preview = document.querySelector("#avatar-preview");
    preview.src = dataUrl;
    preview.hidden = false;
  } catch (err) {
    alertMessage(err.message, false);
    event.target.value = "";
  }
}

// runs when the sign-up form is submitted
async function handleSignup(event) {
  event.preventDefault(); // stop the browser from reloading the page

  const form = event.target;
  const button = document.querySelector("#signupSubmit");

  // turn the form fields into a plain object, trimming spaces
  const user = {};
  new FormData(form).forEach((value, key) => {
    user[key] = typeof value === "string" ? value.trim() : value;
  });

  // the avatar is optional, so don't send an empty one
  if (!user.avatar) {
    delete user.avatar;
  }

  button.disabled = true;
  button.textContent = "Signing up...";

  try {
    const services = new ExternalServices();
    await services.registerUser(user);

    form.reset();
    clearAvatar();
    alertMessage("Account created! Your sign-up was successful.", true, "success");
  } catch (err) {
    let message = "Sign-up failed. Please check your details and try again.";
    if (err.name === "servicesError") {
      // the server may send a plain string or an object with a message
      if (typeof err.message === "string") {
        message = err.message;
      } else if (err.message && err.message.message) {
        message = err.message.message;
      }
    }
    alertMessage(message);
  } finally {
    button.disabled = false;
    button.textContent = "Sign Up";
  }
}

loadHeaderFooter();

document
  .querySelector("#avatarFile")
  .addEventListener("change", handleAvatarChange);

document
  .querySelector("#signup-form")
  .addEventListener("submit", handleSignup);