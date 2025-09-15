function PageNotFound() {

  return (
    <div style={{
        height: "100vh",
        display: "flex",
        color: "#212529",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center"
    }}>
    <h1 style={{
        fontWeight: "bold",
        fontSize: "10rem"
    }}>404</h1>
    <p style={{
        fontSize: "2.5rem",
        marginTop: "2rem"
    }}>Stranica nije pronađena</p>
    </div>
  );
}

export default PageNotFound;
