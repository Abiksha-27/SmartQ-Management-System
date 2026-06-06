const BASE_URL = "http://localhost:8090/api";

function registerUser() {

    const user = {
        name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        password: document.getElementById("password").value
    };

    fetch(`${BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(user)
    })
    .then(response => response.text())
    .then(data => {
        alert(data);
		window.location.href = "login.html";
    });
}

function loginUser() {

    const user = {
        email: document.getElementById("loginEmail").value,
        password: document.getElementById("loginPassword").value
    };

    fetch(`${BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(user)
    })
    .then(response => response.text())
    .then(data => {
        if (data.includes("successful")) {
            alert("Login Successful");
            window.location.href = "dashboard.html";
        } else {
            alert(data);
        }
    })
    .catch(error => {
        alert("Login Failed");
        console.log(error);
    });
}

function combinedSearch() {

    const div = document.getElementById("combinedSearchResult");

    if (div.innerHTML.trim() !== "") {
        div.innerHTML = "";
        return;
    }

    const keyword = document
        .getElementById("combinedSearchText")
        .value
        .trim()
        .toLowerCase();

    if (keyword === "") {
        alert("Enter search text");
        return;
    }

    fetch(`${BASE_URL}/services`)
    .then(res => res.json())
    .then(services => {

        const matchedServices = services.filter(service =>
            service.serviceName.toLowerCase().includes(keyword) ||
            service.organization.name.toLowerCase().includes(keyword) ||
            service.organization.type.toLowerCase().includes(keyword) ||
            service.organization.location.toLowerCase().includes(keyword)
        );

        let result = "<h3>Search Results</h3>";

        if (matchedServices.length === 0) {
            result += "<p>No matching result found</p>";
        }

        matchedServices.forEach(service => {

            result += `
                <div class="search-card">

                    <h3>${service.serviceName}</h3>

                    <p><b>Organization:</b>
                       ${service.organization.name}</p>

                    <p><b>Type:</b>
                       ${service.organization.type}</p>

                    <p><b>Location:</b>
                       ${service.organization.location}</p>

                    <p><b>Average Time:</b>
                       ${service.averageServiceTime} Minutes</p>

                </div>
            `;
        });

        div.innerHTML = result;
    })
    .catch(error => {
        console.log(error);
        alert("Search failed");
    });
}

function bookToken() {

    const userName = document.getElementById("userName").value;
    const serviceId = document.getElementById("serviceSelect").value;

    if(userName.trim() === ""){
        alert("Enter your name");
        return;
    }
	fetch(`${BASE_URL}/tokens/book?userId=1&serviceId=${serviceId}&customerName=${userName}`, {
	    method: "POST"
	})
   
    .then(res => res.json())
    .then(data => {

        document.getElementById("tokenResult").innerHTML = `
            <h2>Token Booked Successfully</h2>

            <p><b>Name:</b> ${userName}</p>

            <p><b>Organization:</b> ${data.queueService.organization.name}</p>

            <p><b>Service:</b> ${data.queueService.serviceName}</p>

            <p><b>Token Number:</b> ${data.tokenNumber}</p>

            <p><b>Status:</b> ${data.status}</p>
        `;
	
		  document.getElementById("userName").value = "";

		  document.getElementById("organizationSelect").selectedIndex = 0;

		  document.getElementById("serviceSelect").innerHTML =
		      '<option value="">Select Service</option>';

		  document.getElementById("userName").focus();
    });
}
function checkQueueStatus() {
	const div = document.getElementById("queueStatusResult");

	  if(div.innerHTML.trim() !== ""){
	      div.innerHTML = "";
	      return;
	  }

    const tokenId = document.getElementById("tokenIdInput").value;

    fetch(`${BASE_URL}/tokens/status/${tokenId}`)
    .then(res => res.json())
    .then(data => {

        document.getElementById("queueStatusResult").innerHTML = `
            <h3>Queue Status</h3>
            <p><b>Token Number:</b> ${data.tokenNumber}</p>
            <p><b>Status:</b> ${data.status}</p>
			<p><b>Queue Position:</b> ${data.queuePosition}</p>
            <p><b>People Ahead:</b> ${data.peopleAhead}</p>
            <p><b>Estimated Waiting Time:</b> ${data.estimatedWaitingTime} minutes</p>
        `;

    });
}

function loadWaitingQueue() {
    const serviceId = document.getElementById("staffServiceId").value;

    fetch(`${BASE_URL}/staff/queue/${serviceId}`)
    .then(res => res.json())
    .then(data => {
        let result = "<h3>Waiting Queue</h3>";

        data.forEach(token => {
            result += `
                <p>
                    <b>ID:</b> ${token.id} |
                    <b>Token:</b> ${token.tokenNumber} |
                    <b>Status:</b> ${token.status}
                </p>
            `;
        });

        document.getElementById("staffResult").innerHTML = result;
    });
}

function callNextToken() {
    const serviceId = document.getElementById("staffServiceId").value;

    fetch(`${BASE_URL}/staff/call-next/${serviceId}`, {
        method: "PUT"
    })
    .then(res => {
        if (!res.ok) {
            throw new Error("No waiting tokens for this service");
        }
        return res.json();
    })
    .then(data => {
        document.getElementById("staffResult").innerHTML = `
            <h3>Now Processing</h3>
            <p><b>ID:</b> ${data.id}</p>
            <p><b>Token:</b> ${data.tokenNumber}</p>
            <p><b>Status:</b> ${data.status}</p>
        `;
    })
    .catch(error => {
        document.getElementById("staffResult").innerHTML = `
            <h3 style="color:red;">${error.message}</h3>
        `;
    });
}

function completeToken() {
    const tokenId = document.getElementById("tokenId").value;

    fetch(`${BASE_URL}/staff/complete/${tokenId}`, {
        method: "PUT"
    })
    .then(res => {
        if (!res.ok) {
            throw new Error("Token not found");
        }
        return res.text();
    })
    .then(data => {
        alert("Token completed successfully");
        document.getElementById("tokenId").value = "";
    })
    .catch(error => {
        alert(error.message);
    });
} 

function skipToken() {
    const tokenId = document.getElementById("tokenId").value;

    fetch(`${BASE_URL}/staff/skip/${tokenId}`, {
        method: "PUT"
    })
    .then(res => {
        if (!res.ok) {
            throw new Error("Token not found");
        }
        return res.text();
    })
    .then(data => {
        alert("Token skipped successfully");
        document.getElementById("tokenId").value = "";
    })
    .catch(error => {
        alert(error.message);
    });
}
function addOrganization() {
	if(
	    document.getElementById("orgName").value.trim() === "" ||
	    document.getElementById("orgType").value.trim() === "" ||
	    document.getElementById("orgLocation").value.trim() === ""
	){
	    alert("Please fill all fields");
	    return;
	}

    const organization = {
        name: document.getElementById("orgName").value,
        type: document.getElementById("orgType").value,
        location: document.getElementById("orgLocation").value
    };

    fetch(`${BASE_URL}/organizations`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(organization)
    })
    .then(res => res.json())
    .then(data => {

        alert("Organization Added Successfully");

        // Clear input fields
        document.getElementById("orgName").value = "";
        document.getElementById("orgType").value = "";
        document.getElementById("orgLocation").value = "";

    });
}
function viewOrganizations() {

    const div = document.getElementById("adminResult");

    if(div.innerHTML.trim() !== ""){
        div.innerHTML = "";
        return;
    }

    fetch(`${BASE_URL}/organizations`)
    .then(res => res.json())
    .then(data => {
        let result = "<h3>Organizations</h3>";

        data.forEach(org => {
            result += `
                <p>
                    <b>ID:</b> ${org.id}<br>
                    <b>Name:</b> ${org.name}<br>
                    <b>Type:</b> ${org.type}<br>
                    <b>Location:</b> ${org.location}
                </p>
                <hr>
            `;
        });

        div.innerHTML = result;
    });
}
function addService() {

    if (
        document.getElementById("serviceOrgId").value.trim() === "" ||
        document.getElementById("serviceName").value.trim() === "" ||
        document.getElementById("avgTime").value.trim() === ""
    ) {
        alert("Please fill all fields");
        return;
    }

    const organizationId = document.getElementById("serviceOrgId").value;

    const service = {
        serviceName: document.getElementById("serviceName").value,
        averageServiceTime: document.getElementById("avgTime").value
    };

    fetch(`${BASE_URL}/services/${organizationId}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(service)
    })
    .then(res => res.json())
    .then(data => {
        alert("Service Added Successfully");

        document.getElementById("serviceOrgId").value = "";
        document.getElementById("serviceName").value = "";
        document.getElementById("avgTime").value = "";
    });
}	

function viewServices() {

    const div = document.getElementById("adminResult");

    if(div.innerHTML.trim() !== ""){
        div.innerHTML = "";
        return;
    }

    fetch(`${BASE_URL}/services`)
    .then(res => res.json())
    .then(data => {

        let result = "<h3>All Services</h3>";

        data.forEach(service => {
            result += `
                <p>
                    <b>ID:</b> ${service.id}<br>
                    <b>Service:</b> ${service.serviceName}<br>
                    <b>Average Time:</b> ${service.averageServiceTime} minutes<br>
                    <b>Organization:</b> ${service.organization.name}
                </p>
                <hr>
            `;
        });

        div.innerHTML = result;
    });
}
	
function loadCounts(){

    fetch(`${BASE_URL}/organizations`)
    .then(res => res.json())
    .then(data => {
        document.getElementById("orgCount").innerText = data.length;
    });

    fetch(`${BASE_URL}/services`)
    .then(res => res.json())
    .then(data => {
        document.getElementById("serviceCount").innerText = data.length;
    });

    fetch(`${BASE_URL}/tokens`)
    .then(res => res.json())
    .then(data => {

        document.getElementById("tokenCount").innerText = data.length;

        let waiting = 0;
        let completed = 0;
        let processing = 0;
        let skipped = 0;

        data.forEach(token => {
            if(token.status === "WAITING") waiting++;
            if(token.status === "COMPLETED") completed++;
            if(token.status === "PROCESSING") processing++;
            if(token.status === "SKIPPED") skipped++;
        });

        document.getElementById("waitingCount").innerText = waiting;
        document.getElementById("completedCount").innerText = completed;
        document.getElementById("processingCount").innerText = processing;
        document.getElementById("skippedCount").innerText = skipped;
    });
}

	function searchOrganization() {
		const div = document.getElementById("searchResult");

		  if(div.innerHTML.trim() !== ""){
		      div.innerHTML = "";
		      return;
		  }

	    const keyword = document.getElementById("searchText").value.toLowerCase();

	    fetch(`${BASE_URL}/organizations`)
	    .then(res => res.json())
	    .then(data => {

	        const filtered = data.filter(org =>
	            org.name.toLowerCase().includes(keyword) ||
	            org.type.toLowerCase().includes(keyword) ||
	            org.location.toLowerCase().includes(keyword)
	        );

	        let result = "<h3>Search Results</h3>";

	        if (filtered.length === 0) {
	            result += "<p>No organization found</p>";
	        }

	        filtered.forEach(org => {
	            result += `
	                <p>
	                    <b>ID:</b> ${org.id}<br>
	                    <b>Name:</b> ${org.name}<br>
	                    <b>Type:</b> ${org.type}<br>
	                    <b>Location:</b> ${org.location}
	                </p>
	                <hr>
	            `;
	        });

	        document.getElementById("searchResult").innerHTML = result;
	    });
	}
	function searchService() {

	    const div = document.getElementById("serviceSearchResult");
	    const input = document.getElementById("serviceSearchText");
	    const keyword = input.value.trim().toLowerCase();

	    // 2nd click hides only if same search result already showing
	    if (div.innerHTML.trim() !== "") {
	        div.innerHTML = "";
	        return;
	    }

	    if (keyword === "") {
	        alert("Please enter service name");
	        return;
	    }

	    fetch(`${BASE_URL}/services`)
	    .then(res => res.json())
	    .then(data => {

	        const filtered = data.filter(service =>
	            service.serviceName.toLowerCase().includes(keyword) ||
	            service.organization.name.toLowerCase().includes(keyword) ||
	            service.organization.type.toLowerCase().includes(keyword)
	        );

	        let result = "<h3>Service Results</h3>";

	        if (filtered.length === 0) {
	            result += "<p>No service found</p>";
	        }

	        filtered.forEach(service => {
	            result += `
	                <p>
	                    <b>ID:</b> ${service.id}<br>
	                    <b>Service:</b> ${service.serviceName}<br>
	                    <b>Average Time:</b> ${service.averageServiceTime} minutes<br>
	                    <b>Organization:</b> ${service.organization.name}
	                </p>
	                <hr>
	            `;
	        });

	        div.innerHTML = result;
	    })
	    .catch(error => {
	        console.log(error);
	        alert("Unable to search services");
	    });
	}	
	function loadMyTokens() {
		const div = document.getElementById("myTokensResult");

		    if(div.innerHTML.trim() !== ""){
		        div.innerHTML = "";
		        return;
		    }

	    fetch(`${BASE_URL}/tokens`)
	    .then(res => res.json())
	    .then(data => {

	        let result = "<h3>Token History</h3>";

	        const myTokens = data.filter(token => token.user.id === 1);

	        if(myTokens.length === 0){
	            result += "<p>No tokens found</p>";
	        }

	        myTokens.forEach(token => {
	            result += `
	                <p>
					<b>Name:</b>${token.customerName}<br>
	                    <b>Token ID:</b> ${token.id}<br>
	                    <b>Token Number:</b> ${token.tokenNumber}<br>
	                    <b>Status:</b> ${token.status}<br>
	                    <b>Service:</b> ${token.queueService.serviceName}<br>
	                    <b>Organization:</b> ${token.queueService.organization.name}
	                </p>
	                <hr>
	            `;
	        });

	        document.getElementById("myTokensResult").innerHTML = result;
	    });
	}
	
	
	function loadCurrentToken() {
		const div = document.getElementById("currentTokenResult");

		    if(div.innerHTML.trim() !== ""){
		        div.innerHTML = "";
		        return;
		    }

	    fetch(`${BASE_URL}/tokens`)
	    .then(response => response.json())
	    .then(data => {

	        let activeTokens = data.filter(token =>
	            token.status === "WAITING" ||
	            token.status === "PROCESSING"
	        );

	        if(activeTokens.length === 0){

	            document.getElementById("currentTokenResult").innerHTML =
	                "<p>No Active Token</p>";

	            return;
	        }

	        let token = activeTokens[activeTokens.length - 1];

	        document.getElementById("currentTokenResult").innerHTML = `

	            <h3>${token.tokenNumber}</h3>
				<p><b>Name:</b>${token.customerName}</p>

	            <p><b>Status:</b> ${token.status}</p>

	            <p><b>Service:</b> ${token.queueService.serviceName}</p>

	            <p><b>Organization:</b> ${token.queueService.organization.name}</p>

	        `;
	    });
	}
	
	
	function deleteOrganization() {

	    const id = document.getElementById("deleteOrgId").value;

	    if (!id) {
	        alert("Enter Organization ID");
	        return;
	    }

	    fetch(`${BASE_URL}/organizations/${id}`, {
	        method: "DELETE"
	    })
	    .then(res => res.text())
	    .then(data => {
	        alert(data);
	    })
	    .catch(err => {
	        console.log(err);
	        alert("Delete failed");
	    });
	}	
	function deleteService() {

	    const id =
	        document.getElementById("deleteServiceId").value;

	    if(!id){
	        alert("Enter Service ID");
	        return;
	    }

	    if(!confirm("Are you sure you want to delete this service?")){
	        return;
	    }

	    fetch(`${BASE_URL}/services/${id}`, {
	        method: "DELETE"
	    })
	    .then(res => res.text())
	    .then(data => {

	        alert(data);

	        document.getElementById("deleteServiceId").value = "";

	        loadCounts();
	    })
	    .catch(err => {
	        console.log(err);
	        alert("Delete failed");
	    });
	}	
	function cancelToken() {

	    const tokenId =
	        document.getElementById("cancelTokenId").value;

	    if(tokenId === ""){
	        alert("Enter Token ID");
	        return;
	    }

	    fetch(`${BASE_URL}/tokens/${tokenId}/cancel`, {
	        method: "PUT"
	    })
	    .then(res => res.text())
	    .then(data => {

	        document.getElementById("cancelResult").innerHTML =
	            `<p style="color:red">${data}</p>`;

	        document.getElementById("cancelTokenId").value = "";
	    })
	    .catch(err => {
	        alert("Unable to cancel token");
	    });
	}

	function loadQueueUpdates() {

	    const div = document.getElementById("queueUpdatesResult");

	    if(div.innerHTML.trim() !== ""){
	        div.innerHTML = "";
	        return;
	    }

	    fetch(`${BASE_URL}/tokens`)
	    .then(res => res.json())
	    .then(tokens => {

	        let result = `

	        <h3>Current Queue Board</h3>

	        <table class="queue-table">
	            <tr>
	                <th>ID</th>
	                <th>Token</th>
	                <th>Status</th>
	                <th>Service</th>
	                <th>Organization</th>
	            </tr>
	        `;

	        const activeTokens = tokens.filter(token =>
	            token.status === "WAITING" ||
	            token.status === "PROCESSING"
	        );

	        if(activeTokens.length === 0){
	            result += `
	                <tr>
	                    <td colspan="5">No Active Tokens</td>
	                </tr>
	            `;
	        }

	        activeTokens.forEach(token => {

	            result += `
	            <tr>
	                <td>${token.id}</td>
	                <td>${token.tokenNumber}</td>
	                <td class="${token.status.toLowerCase()}">
	                    ${token.status}
	                </td>
	                <td>${token.queueService.serviceName}</td>
	                <td>${token.queueService.organization.name}</td>
	            </tr>
	            `;
	        });

	        result += `</table>`;

	        result += `

	        <h3 style="margin-top:30px;">Recent Activities</h3>

	        <table class="queue-table">
	            <tr>
	                <th>ID</th>
	                <th>Token</th>
	                <th>Status</th>
	                <th>Service</th>
	                <th>Organization</th>
	            </tr>
	        `;

	        const recent = tokens.slice(-5).reverse();

	        recent.forEach(token => {

	            result += `
	            <tr>
	                <td>${token.id}</td>
	                <td>${token.tokenNumber}</td>
	                <td class="${token.status.toLowerCase()}">
	                    ${token.status}
	                </td>
	                <td>${token.queueService.serviceName}</td>
	                <td>${token.queueService.organization.name}</td>
	            </tr>
	            `;
	        });

	        result += `</table>`;

	        div.innerHTML = result;
	    });
	}
	function loadOrganizations() {

	    fetch(`${BASE_URL}/organizations`)
	    .then(res => res.json())
	    .then(data => {

	        const select =
	            document.getElementById("organizationSelect");

	        select.innerHTML =
	            '<option value="">Select Organization</option>';

	        data.forEach(org => {

	            select.innerHTML += `
	                <option value="${org.id}">
	                    ${org.name}
	                </option>
	            `;
	        });
	    })
	    .catch(error => {
	        console.log(error);
	        alert("Unable to load organizations");
	    });
	}
	function loadServices() {

	    const orgId =
	        document.getElementById("organizationSelect").value;

	    if(orgId === ""){
	        alert("Select Organization");
	        return;
	    }

	    fetch(`${BASE_URL}/services`)
	    .then(res => res.json())
	    .then(data => {

	        const select =
	            document.getElementById("serviceSelect");

	        select.innerHTML =
	            '<option value="">Select Service</option>';

	        const filtered =
	            data.filter(service =>
	                service.organization.id == orgId
	            );

	        filtered.forEach(service => {

	            select.innerHTML += `
	                <option value="${service.id}">
	                    ${service.serviceName}
	                </option>
	            `;
	        });
	    })
	    .catch(error => {
	        console.log(error);
	        alert("Unable to load services");
	    });
	}