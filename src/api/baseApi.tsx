import axiosBase from 'axios'
export const axios = axiosBase.create({
  baseURL: 'https://script.google.com/macros/s/',
  headers: {
    'Content-Type': 'application/json',
    // 'X-Requested-With': 'XMLHttpRequest',
  },
  responseType: 'json',
})
