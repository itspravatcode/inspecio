import React from 'react'
import spinner from "../../../assets/spinner.svg"
import { Image } from "antd";

const Loader = () => {
  return (
    <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh", // or any height you want
      }}><Image width={50} height={50} src={spinner} preview={false}/></div>
  )
}

export default Loader
