const baseURL = import.meta.env.VITE_SERVER_URL;

const checkoutURL = "https://wdd330-backend-osp8.onrender.com/checkout";
const usersURL = "https://wdd330-backend-osp8.onrender.com/users";

async function convertToJson(res) {
  const data = await res.json();
  if (res.ok) {
    return data;
  } else {
    throw { name: "servicesError", message: data };
  }
}

export default class ExternalServices {
  // ask the server for one shelf (category)
  async getData(category) {
    const response = await fetch(`${baseURL}products/search/${category}`);
    const data = await convertToJson(response);
    return data.Result;
  }

  // ask the server for one single product
  async findProductById(id) {
    const response = await fetch(`${baseURL}product/${id}`);
    const data = await convertToJson(response);
    return data.Result;
  }

    // create a new customer account
  async registerUser(user) {
    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(user),
    };
    const response = await fetch(usersURL, options);
    return await convertToJson(response);
  }

  // send an order to the server
  async checkout(order) {
    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(order),
    };
    const response = await fetch(checkoutURL, options);
    return await convertToJson(response);
  }
}
